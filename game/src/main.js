// Sunward Drift boot: build the isles, run the play loop, or stage a screenshot scene.

import { createAudio } from './audio.js';
import { bindHud, drawHud, drawLabels, toast } from './hud.js';
import { createInput } from './input.js';
import { buildActorMeshes, buildLandmarkMesh, buildScatterMesh } from './landmarks.js';
import { clamp, dist2, lerp, mat4LookAt, mat4Multiply, mat4Perspective, wrapAngle } from './math3d.js';
import { buildGpsMesh, createRenderer } from './renderer.js';
import { applyShot } from './shots.js';
import { createQuests, cycleQuest, interact, objectiveOf, QUEST_ORDER } from './quests.js';
import {
  LANDMARKS, SEA, WORLD, heightAt, isBlocked, routeWaypoints, scatterProps,
} from './world.js';
import { buildTerrainMesh, buildWaterMesh } from './meshes.js';
import { groundColor } from './world.js';

const STEP = 1 / 60;
const canvas = document.getElementById('game');
const status = document.getElementById('status');
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');

const terrain = buildTerrainMesh(heightAt, groundColor, WORLD, 120);
const water = buildWaterMesh(WORLD, SEA);
const props = scatterProps();
const scatter = buildScatterMesh(props);
const landmarks = buildLandmarkMesh();
const actors = buildActorMeshes();
const renderer = createRenderer(canvas);
const input = createInput(canvas);
const audio = createAudio();
const ui = bindHud();
const quests = createQuests();

const mina = { x: 118, z: 418, y: 0, yaw: 3.3, vy: 0 };
const rover = { x: 128, z: 414, y: 0, yaw: 3.1, speed: 0 };
mina.y = heightAt(mina.x, mina.z);
rover.y = heightAt(rover.x, rover.z);

const game = {
  mina, rover, quests,
  driving: false,
  yawCam: 3.35,
  pitchCam: 0.28,
  camDist: 11,
  time: 0.34,
  title: !shot,
  showQuests: false,
  showMap: false,
  showHelp: false,
  prompt: '',
  toast: '',
  speed: 0,
  x: mina.x,
  z: mina.z,
  yaw: mina.yaw,
  route: [],
  objective: objectiveOf(quests),
};

if (shot) applyShot(game, shot);

function actor() {
  return game.driving ? rover : mina;
}

function tryMove(body, nx, nz) {
  if (!isBlocked(nx, body.z)) body.x = nx;
  if (!isBlocked(body.x, nz)) body.z = nz;
  body.x = clamp(body.x, 10, WORLD - 10);
  body.z = clamp(body.z, 10, WORLD - 10);
}

function updatePlay(dt) {
  const look = input.takeLook();
  game.yawCam -= look.x * 0.005;
  game.pitchCam = clamp(game.pitchCam + look.y * 0.004, 0.08, 1.15);
  game.camDist = clamp(game.camDist + input.takeWheel() * 0.01, 5, 18);

  if (game.title) {
    if (input.takeClick() || input.take('use') || input.held('forward')) {
      game.title = false;
      document.getElementById('title').hidden = true;
      audio.start();
    }
    game.time = (game.time + dt * 0.004) % 1;
    return;
  }

  if (input.take('quests')) { game.showQuests = !game.showQuests; audio.ui(); }
  if (input.take('map')) { game.showMap = !game.showMap; audio.ui(); }
  if (input.take('help')) { game.showHelp = !game.showHelp; audio.ui(); }
  if (input.take('pause')) {
    game.showQuests = false;
    game.showMap = false;
    game.showHelp = false;
  }
  for (let i = 0; i < QUEST_ORDER.length; i += 1) {
    if (input.take(String(i + 1))) {
      // number keys are not aliased; handled below via raw key if needed
    }
  }

  if (input.take('vehicle')) {
    const d = dist2(mina.x, mina.z, rover.x, rover.z);
    if (game.driving) {
      game.driving = false;
      mina.x = rover.x + Math.sin(rover.yaw + 1.2) * 2.2;
      mina.z = rover.z + Math.cos(rover.yaw + 1.2) * 2.2;
      mina.y = heightAt(mina.x, mina.z);
      toast(ui, 'Mina hops off the Solar Rover.');
    } else if (d < 4.5) {
      game.driving = true;
      toast(ui, 'Solar Rover online. Hold Shift for turbo.');
    } else {
      toast(ui, 'Walk up to the Solar Rover and press F.');
    }
    audio.ui();
  }

  const body = actor();
  if (game.driving) {
    const turbo = input.held('sprint') ? 1.55 : 1;
    if (input.held('forward')) rover.speed += 18 * turbo * dt;
    else if (input.held('back')) rover.speed -= 14 * dt;
    else rover.speed *= 1 - 1.8 * dt;
    rover.speed = clamp(rover.speed, -8, 22 * turbo);
    const steer = (input.held('left') ? 1 : 0) - (input.held('right') ? 1 : 0);
    rover.yaw += steer * dt * (1.6 + Math.abs(rover.speed) * 0.04);
    const nx = rover.x + Math.sin(rover.yaw) * rover.speed * dt;
    const nz = rover.z + Math.cos(rover.yaw) * rover.speed * dt;
    tryMove(rover, nx, nz);
    rover.y = lerp(rover.y, heightAt(rover.x, rover.z) + 0.05, 0.35);
    mina.x = rover.x;
    mina.z = rover.z;
    mina.y = rover.y;
    game.speed = Math.abs(rover.speed) * 3.4;
    audio.setEngine(Math.abs(rover.speed), true);
  } else {
    let mx = 0;
    let mz = 0;
    if (input.held('forward')) { mx += Math.sin(game.yawCam); mz += Math.cos(game.yawCam); }
    if (input.held('back')) { mx -= Math.sin(game.yawCam); mz -= Math.cos(game.yawCam); }
    if (input.held('left')) { mx += Math.sin(game.yawCam - Math.PI / 2); mz += Math.cos(game.yawCam - Math.PI / 2); }
    if (input.held('right')) { mx += Math.sin(game.yawCam + Math.PI / 2); mz += Math.cos(game.yawCam + Math.PI / 2); }
    const len = Math.hypot(mx, mz);
    const pace = input.held('sprint') ? 9.2 : 5.4;
    if (len > 0) {
      mx = (mx / len) * pace * dt;
      mz = (mz / len) * pace * dt;
      tryMove(mina, mina.x + mx, mina.z + mz);
      mina.yaw = Math.atan2(mx, mz);
      game.stepT = (game.stepT || 0) + dt;
      if (game.stepT > 0.32) { audio.foot(); game.stepT = 0; }
    }
    if (input.take('jump') && Math.abs(mina.y - heightAt(mina.x, mina.z)) < 0.2) mina.vy = 5.2;
    mina.vy -= 16 * dt;
    mina.y += mina.vy * dt;
    const ground = heightAt(mina.x, mina.z);
    if (mina.y < ground) { mina.y = ground; mina.vy = 0; }
    game.speed = len > 0 ? pace : 0;
    audio.setEngine(0, false);
  }

  const nearRover = !game.driving && dist2(mina.x, mina.z, rover.x, rover.z) < 4.5;
  game.prompt = nearRover ? 'F  Enter Solar Rover' : 'E  Interact    F  Rover    Q  Quests    M  Map';
  if (input.take('use')) {
    const notes = interact(quests, body.x, body.z);
    if (notes.length) {
      notes.forEach((n) => toast(ui, n));
      audio.pickup();
      status.textContent = notes.join(' ');
    } else {
      const lm = LANDMARKS.find((l) => dist2(body.x, body.z, l.x, l.z) < l.r);
      toast(ui, lm ? lm.blurb : 'Nothing to gather here.');
    }
  }

  game.time = (game.time + dt * 0.008) % 1;
  audio.night(game.time > 0.72 || game.time < 0.22);
}

function cameraFor(body) {
  const dist = game.camDist;
  const cp = Math.cos(game.pitchCam);
  const eye = [
    body.x - Math.sin(game.yawCam) * dist * cp,
    body.y + 2.4 + Math.sin(game.pitchCam) * dist,
    body.z - Math.cos(game.yawCam) * dist * cp,
  ];
  const ground = heightAt(eye[0], eye[2]);
  if (eye[1] < ground + 1.6) eye[1] = ground + 1.6;
  for (const lm of LANDMARKS) {
    if (dist2(eye[0], eye[2], lm.x, lm.z) < 14) eye[1] = Math.max(eye[1], heightAt(lm.x, lm.z) + 10);
  }
  const target = [body.x, body.y + 1.6, body.z];
  return { eye, target };
}

let gpsStamp = 0;
let gpsMesh = null;
let lastObj = '';

function refreshRoute() {
  const body = actor();
  game.objective = objectiveOf(quests);
  const key = `${game.objective.x.toFixed(1)},${game.objective.z.toFixed(1)},${quests.active}`;
  if (key !== lastObj || Math.hypot(body.x - (game.route[0]?.x ?? 0), body.z - (game.route[0]?.z ?? 0)) > 6) {
    game.route = routeWaypoints(body.x, body.z, game.objective.x, game.objective.z);
    gpsMesh = buildGpsMesh(game.route, heightAt);
    gpsStamp += 1;
    lastObj = key;
  }
}

function framePlay() {
  const body = actor();
  game.x = body.x;
  game.z = body.z;
  game.yaw = game.yawCam;
  refreshRoute();
  const cam = cameraFor(body);
  const night = game.time > 0.72 || game.time < 0.22 ? 0.85 : Math.max(0, Math.abs(game.time - 0.5) * 1.4 - 0.2);
  renderer.draw({
      terrain, water, scatter, landmarks,
    minaMesh: actors.mina,
    roverMesh: actors.rover,
    mina, rover,
    actor: { x: body.x, y: body.y, z: body.z, yaw: game.driving ? rover.yaw : mina.yaw },
    driving: game.driving,
    eye: cam.eye,
    target: cam.target,
    fov: 1.05,
    time: game.time,
    night,
    gps: gpsMesh,
    gpsStamp,
  });
  drawHud(ui, game);
  const aspect = canvas.clientWidth / Math.max(1, canvas.clientHeight);
  const proj = mat4Perspective(1.05, aspect, 0.2, 700);
  const view = mat4LookAt(cam.eye, cam.target, [0, 1, 0]);
  drawLabels(game, mat4Multiply(proj, view));
  document.getElementById('title').hidden = !game.title;
}

function runShot() {
  applyShot(game, shot);
  document.getElementById('title').hidden = true;
  let n = 0;
  function paint() {
    framePlay();
    n += 1;
    if (n < 4) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  let acc = 0;
  let last = performance.now();
  function frame(now) {
    requestAnimationFrame(frame);
    acc += Math.min((now - last) / 1000, 0.25);
    last = now;
    while (acc >= STEP) {
      updatePlay(STEP);
      acc -= STEP;
    }
    framePlay();
  }
  status.textContent = 'Sunward Drift. Click to begin.';
  requestAnimationFrame(frame);
}

window.addEventListener('keydown', (e) => {
  if (e.code.startsWith('Digit')) {
    const n = Number(e.code.slice(5));
    if (n >= 1 && n <= 5) {
      quests.active = QUEST_ORDER[n - 1];
      audio.ui();
    }
  }
});

ui.questList.addEventListener('click', (e) => {
  const li = e.target.closest('li');
  if (!li) return;
  const idx = [...ui.questList.children].indexOf(li);
  if (idx >= 0) quests.active = QUEST_ORDER[idx];
});

if (shot) runShot();
else runGame();

export { cycleQuest, wrapAngle, SEA };
