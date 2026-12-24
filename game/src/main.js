// Sunward Drift boot: build the isles, run the play loop, or stage a screenshot.

import * as THREE from 'three';
import { createAudio } from './audio/synth.js';
import { createCameraRig, updateCameraRig } from './render/cameraRig.js';
import { createLighting, updateLighting } from './render/lighting.js';
import { createParticles, updateParticles } from './render/particles.js';
import { createSky, updateSky } from './render/sky.js';
import { createGlider, updateGlider } from './gameplay/glider.js';
import { createHero, updateHero } from './gameplay/hero.js';
import { createInput } from './gameplay/input.js';
import { addItem, createInventory, grantXp, tryCraft } from './gameplay/inventory.js';
import { nearestNpc, spawnNpcs } from './gameplay/npcs.js';
import { createQuests, objectiveOf, QUEST_IDS } from './gameplay/quests.js';
import { createRover, updateRover } from './gameplay/rover.js';
import { hasSave, readSave, writeSave } from './gameplay/save.js';
import { createWeather, updateWeather } from './gameplay/weather.js';
import { applyShot } from './shots.js';
import { banner, bindHud, drawHud, toast } from './ui/hud.js';
import { revealFog } from './ui/maps.js';
import { buildLandmarks, updateLandmarks } from './world/landmarks.js';
import { buildScatter } from './world/scatter.js';
import { LANDMARKS, heightAt, routeWaypoints, buildTerrainMesh } from './world/terrain.js';
import { createWater, updateWater } from './world/water.js';

const canvas = document.getElementById('game');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(58, 1, 0.2, 900);
const lights = createLighting(scene);
const sky = createSky();
scene.add(sky);
scene.add(buildTerrainMesh());
const water = createWater();
scene.add(water);
scene.add(buildScatter());
const landmarks = buildLandmarks();
scene.add(landmarks.root);
const particles = createParticles();
scene.add(particles.birds, particles.flies, particles.dust, particles.sparks);

const gps = new THREE.Mesh(
  new THREE.BufferGeometry(),
  new THREE.MeshBasicMaterial({ color: 0xffd24a, side: THREE.DoubleSide }),
);
scene.add(gps);

const hero = createHero();
scene.add(hero.group);
const rover = createRover();
scene.add(rover.group);
hero.y = heightAt(hero.x, hero.z);
rover.y = heightAt(rover.x, rover.z);

const input = createInput(canvas);
const audio = createAudio();
const ui = bindHud();
const npcs = spawnNpcs(scene);
const rig = createCameraRig(camera);

const game = {
  hero, rover, glider: createGlider(), quests: createQuests(), inv: createInventory(),
  weatherState: createWeather(), weather: 'clear',
  time: 0.30, night: 0, golden: 1, driving: false,
  title: !shot, paused: false, showQuests: false, showMap: false, showInv: false,
  fog: {}, fogEnabled: true, discovered: {}, route: [], objective: { label: 'Harbor' },
  x: hero.x, z: hero.z, yaw: 0, prompt: '', modeLabel: 'On foot',
  dialogue: null, rig,
};

if (shot) applyShot(game, shot);
if (!shot && hasSave()) document.getElementById('btn-continue').hidden = false;

function actor() {
  return game.driving ? rover : hero;
}

function rebuildGps() {
  const body = actor();
  game.objective = objectiveOf(game.quests);
  game.route = routeWaypoints(body.x, body.z, game.objective.x, game.objective.z);
  const pts = [];
  for (let i = 0; i < game.route.length - 1; i += 1) {
    const a = game.route[i];
    const b = game.route[i + 1];
    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const len = Math.hypot(dx, dz) || 1;
    const px = (-dz / len) * 0.55;
    const pz = (dx / len) * 0.55;
    const y0 = heightAt(a.x, a.z) + 0.2;
    const y1 = heightAt(b.x, b.z) + 0.2;
    pts.push(a.x - px, y0, a.z - pz, a.x + px, y0, a.z + pz, b.x + px, y1, b.z + pz);
    pts.push(a.x - px, y0, a.z - pz, b.x + px, y1, b.z + pz, b.x - px, y1, b.z - pz);
  }
  gps.geometry.dispose();
  gps.geometry = new THREE.BufferGeometry();
  gps.geometry.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  gps.geometry.computeVertexNormals();
  gps.frustumCulled = false;
}

function interact() {
  const body = actor();
  const npc = nearestNpc(npcs, body.x, body.z, game.night);
  if (npc) {
    game.dialogue = { name: npc.name, text: npc.lines[npc.line % npc.lines.length], npc };
    npc.line += 1;
    if (npc.id === 'sera' && game.quests.chapter === 0) game.quests.chapter = 1;
    if (npc.id === 'nia' && game.night > 0.5) game.quests.night = true;
    if (npc.id === 'toma') game.quests.escort.started = true;
    audio.ui();
    return;
  }
  for (const c of game.quests.crates) {
    if (!c.taken && Math.hypot(body.x - c.x, body.z - c.z) < 3.2) {
      c.taken = true; addItem(game.inv, 'crate'); grantXp(game.inv, 8); toast(ui, 'Recovered a cargo crate.'); audio.pickup();
    }
  }
  for (const s of game.quests.shards) {
    if (!s.taken && Math.hypot(body.x - s.x, body.z - s.z) < 3.2) {
      s.taken = true; addItem(game.inv, 'shard'); grantXp(game.inv, 10); toast(ui, 'Pocketed a sun shard.'); audio.pickup();
    }
  }
  if (Math.hypot(body.x - 498, body.z - 252) < 5 && !game.quests.gears.picked) {
    game.quests.gears.picked = true; addItem(game.inv, 'gear'); toast(ui, 'Took the windmill gear.');
  }
  if (game.quests.gears.picked && Math.hypot(body.x - 198, body.z - 198) < 10) {
    game.quests.gears.delivered = true; toast(ui, 'Fitted the mill gear.');
  }
  if (Math.hypot(body.x - 528, body.z - 438) < 10) game.quests.lens = true;
  if (Math.hypot(body.x - 372, body.z - 492) < 12) {
    game.quests.puzzle.step += 1;
    if (game.quests.puzzle.step >= 3) { game.quests.puzzle.done = true; toast(ui, 'The ruins wake.'); }
  }
  if (Math.hypot(body.x - 540, body.z - 450) < 8) {
    game.quests.fish = Math.min(3, game.quests.fish + 1);
    addItem(game.inv, 'glassfin');
    toast(ui, 'Caught a glassfin.');
  }
  if (Math.hypot(body.x - 430, body.z - 168) < 12) {
    game.quests.guardian = true;
    addItem(game.inv, 'ember');
    toast(ui, 'The forge guardian bows.');
  }
  tryCraft(game.inv).forEach((n) => toast(ui, n));
  if (game.inv.crafted.boost) rover.boost = 1.25;
  if (game.inv.crafted.glider) game.glider.unlocked = true;
}

function discover() {
  const body = actor();
  revealFog(game.fog, body.x, body.z);
  for (const lm of LANDMARKS) {
    if (!game.discovered[lm.id] && Math.hypot(body.x - lm.x, body.z - lm.z) < lm.r + 8) {
      game.discovered[lm.id] = 1;
      banner(ui, lm.region);
      grantXp(game.inv, 15);
    }
  }
  if (game.quests.chapter === 1 && Math.hypot(body.x - 198, body.z - 198) < 14) game.quests.chapter = 2;
  if (game.quests.chapter === 2 && game.quests.puzzle.done && Math.hypot(body.x - 338, body.z - 108) < 14) game.quests.chapter = 3;
  if (game.quests.chapter === 3 && Math.hypot(body.x - 528, body.z - 438) < 14) game.quests.chapter = 4;
}

function persist() {
  writeSave({
    hero: { x: hero.x, z: hero.z }, rover: { x: rover.x, z: rover.z },
    quests: game.quests, inv: game.inv, discovered: game.discovered, fog: game.fog, time: game.time,
  });
}

function applyLoaded(data) {
  if (!data) return;
  hero.x = data.hero.x; hero.z = data.hero.z; hero.y = heightAt(hero.x, hero.z);
  rover.x = data.rover.x; rover.z = data.rover.z;
  Object.assign(game.quests, data.quests);
  Object.assign(game.inv, data.inv);
  game.discovered = data.discovered || {};
  game.fog = data.fog || {};
  game.time = data.time ?? game.time;
}

function update(dt) {
  if (game.title || game.paused || game.dialogue) return;
  const look = input.takeLook();
  updateCameraRig(rig, camera, actor(), look, input.takeWheel(), dt);
  if (input.take('quests')) { game.showQuests = !game.showQuests; audio.ui(); }
  if (input.take('map')) { game.showMap = !game.showMap; audio.ui(); }
  if (input.take('inv')) { game.showInv = !game.showInv; audio.ui(); }
  if (input.take('pause')) game.paused = true;
  if (input.take('rover')) {
    if (game.driving) {
      game.driving = false;
      hero.x = rover.x + 2; hero.z = rover.z + 1; hero.y = heightAt(hero.x, hero.z);
    } else if (Math.hypot(hero.x - rover.x, hero.z - rover.z) < 4.5) game.driving = true;
    else toast(ui, 'Walk to the Solar Rover and press F.');
  }
  if (input.take('glider')) {
    if (!game.glider.unlocked) toast(ui, 'Craft the glider from windcloth and shards.');
    else { game.glider.active = true; game.driving = false; }
  }
  if (game.glider.active) updateGlider(game.glider, hero, input, rig.yaw, dt);
  else updateHero(hero, input, rig.yaw, dt, game.driving);
  updateRover(rover, input, dt, game.driving);
  if (game.driving) { hero.x = rover.x; hero.z = rover.z; hero.y = rover.y; }
  if (input.take('use')) interact();
  game.time = (game.time + dt * 0.007) % 1;
  game.weather = updateWeather(game.weatherState, dt, game.time);
  discover();
  game.modeLabel = game.glider.active ? 'Gliding' : game.driving ? `Solar Rover  ${Math.abs(rover.speed * 3.2).toFixed(0)} km/h` : 'On foot';
  audio.setEngine(Math.abs(rover.speed), game.driving);
  const npc = nearestNpc(npcs, actor().x, actor().z, game.night);
  game.prompt = npc ? `E  Talk to ${npc.name}` : 'E interact · F rover · G glider · Q quests · M map · I satchel';
}

function resize() {
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / Math.max(1, h);
  camera.updateProjectionMatrix();
}

let last = performance.now();
let stepAcc = 0;
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  resize();
  if (!shot) update(dt);
  const body = actor();
  game.x = body.x; game.z = body.z; game.yaw = rig.yaw;
  if (shot) {
    hero.group.visible = !game.driving;
    hero.group.position.set(hero.x, hero.y, hero.z);
    hero.group.rotation.y = hero.yaw;
    rover.group.position.set(rover.x, rover.y, rover.z);
    rover.group.rotation.y = rover.yaw;
    updateCameraRig(rig, camera, body, { x: 0, y: 0 }, 0, 1);
  }
  sky.position.copy(camera.position);
  const skyState = updateSky(sky, game.time, new THREE.Vector3());
  game.night = skyState.night;
  game.golden = skyState.golden;
  const sunDir = updateLighting(lights, scene, body, game.time, game.night, game.golden);
  updateSky(sky, game.time, sunDir);
  updateWater(water, now / 1000, game.night, camera, sunDir);
  updateLandmarks(landmarks, dt, game.night);
  updateParticles(particles, now / 1000, game.night, body);
  rebuildGps();
  renderer.render(scene, camera);
  drawHud(ui, game);
  if (game.dialogue) {
    ui.dialogue.hidden = false;
    ui.dlgName.textContent = game.dialogue.name;
    ui.dlgText.textContent = game.dialogue.text;
  } else ui.dialogue.hidden = true;
  stepAcc += dt;
  if (stepAcc > 8) { persist(); stepAcc = 0; }
}

document.getElementById('btn-new').onclick = () => { game.title = false; audio.start(); };
document.getElementById('btn-continue').onclick = () => { applyLoaded(readSave()); game.title = false; audio.start(); };
document.getElementById('btn-resume').onclick = () => { game.paused = false; };
document.getElementById('btn-save').onclick = () => { persist(); toast(ui, 'Journey saved.'); };
document.getElementById('dlg-next').onclick = () => { game.dialogue = null; };
window.addEventListener('keydown', (e) => {
  if (e.code.startsWith('Digit')) {
    const n = Number(e.code.slice(5));
    if (n >= 1 && n <= QUEST_IDS.length) game.quests.active = QUEST_IDS[n - 1];
  }
});

if (shot) {
  applyShot(game, shot);
  camera.position.set(game.hero.x, game.hero.y + 8, game.hero.z + 12);
}
requestAnimationFrame(frame);
if (shot) {
  let n = 0;
  const wait = () => {
    n += 1;
    if (n > 8) window.__shotReady = true;
    else requestAnimationFrame(wait);
  };
  requestAnimationFrame(wait);
}
