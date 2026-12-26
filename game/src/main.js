// Sunward Drift boot: build the isles, run the play loop, or stage a screenshot.

import * as THREE from 'three';
import { createAudio } from './audio/synth.js';
import { createCameraRig, snapCamera, updateCameraRig } from './render/cameraRig.js';
import { createFeel, feedback, updateFeel } from './render/feel.js';
import { createLighting, sunDirection, updateLighting } from './render/lighting.js';
import { createParticles, updateParticles } from './render/particles.js';
import { createSky, updateSky } from './render/sky.js';
import { buildEnvironment } from './render/environment.js';
import { createFireflies, updateFireflies } from './render/fireflies.js';
import { createGodRays, updateGodRays } from './render/godrays.js';
import { createPost, renderPost, resizePost } from './render/post.js';
import { createBoss, dressBossShot, hitBoss, updateBoss } from './gameplay/boss.js';
import { createCombat, spawnPulse, updateCombat } from './gameplay/combat.js';
import { createGlider, updateGlider } from './gameplay/glider.js';
import { createHero, poseHero, updateHero } from './gameplay/hero.js';
import {
  boardVehicle, createVehicles, leaveVehicle, nearestVehicle, syncRider, updateVehicles,
} from './gameplay/vehicles.js';
import { createInput } from './gameplay/input.js';
import { addItem, createInventory, grantXp, tryCraft } from './gameplay/inventory.js';
import { nearestNpc, spawnNpcs, updateNpcMeshes } from './gameplay/npcs.js';
import { createQuests, objectiveOf, QUEST_IDS } from './gameplay/quests.js';
import { createRover, updateRover } from './gameplay/rover.js';
import { hasSave, readSave, writeSave } from './gameplay/save.js';
import { createWeather, updateWeather } from './gameplay/weather.js';
import { applyShot } from './shots.js';
import { banner, bindHud, drawHud, toast } from './ui/hud.js';
import { revealFog, waystoneAt } from './ui/maps.js';
import { buildShoreFoam, updateShoreFoam } from './world/coast.js';
import { createLife, updateLife } from './world/life.js';
import { buildBridges } from './world/bridges.js';
import { buildCapital, updateCapital } from './world/capital.js';
import { buildLandmarks, updateLandmarks } from './world/landmarks.js';
import { buildNeonCity, updateNeonCity } from './world/neon.js';
import { buildPalace, updatePalace } from './world/palace.js';
import { buildScatter, hideScatterNear, updateScatter } from './world/scatter.js';
import { buildWonders, updateWonders, CAIRN } from './world/wonders.js';
import { LANDMARKS, heightAt, routeWaypoints, buildTerrainMesh } from './world/terrain.js';
import { createWater, updateWater } from './world/water.js';

const canvas = document.getElementById('game');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(1);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.BasicShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NoToneMapping;
renderer.toneMappingExposure = 1.08;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(56, 1, 0.45, 980);
const lights = createLighting(scene);
const sky = createSky();
scene.add(sky);
scene.add(buildTerrainMesh());
const water = createWater();
scene.add(water);
const foam = buildShoreFoam();
scene.add(foam);
const scatter = buildScatter();
scene.add(scatter);
const wonders = buildWonders();
scene.add(wonders.root);
const landmarks = buildLandmarks();
scene.add(landmarks.root);
const particles = createParticles();
scene.add(particles.birds, particles.flies, particles.dust, particles.sparks, particles.rain);
const fireflies = createFireflies();
scene.add(fireflies.group);
const life = createLife();
scene.add(life.root);
const capital = buildCapital();
scene.add(capital.root);
const neon = buildNeonCity();
scene.add(neon.root);
const palace = buildPalace();
scene.add(palace.root);
const bridges = buildBridges();
scene.add(bridges);
const rays = createGodRays();
scene.add(rays.root);
const post = createPost(renderer);
const vehicles = createVehicles();
scene.add(vehicles.skimmer.group, vehicles.jet.group, vehicles.dragon.group);
const combat = createCombat();
combat.foes.forEach((f) => scene.add(f.mesh));
const boss = createBoss();
scene.add(boss.group);

const gps = new THREE.Mesh(
  new THREE.BufferGeometry(),
  new THREE.MeshBasicMaterial({ color: 0xfff4c4, side: THREE.DoubleSide, depthWrite: false, transparent: true, opacity: 0.92 }),
);
  gps.renderOrder = 3;
gps.material.transparent = true;
gps.material.opacity = 0.88;
scene.add(gps);

const hero = createHero();
scene.add(hero.group);
const rover = createRover();
scene.add(rover.group);
const glider = createGlider();
scene.add(glider.wing);
hero.y = heightAt(hero.x, hero.z);
rover.y = heightAt(rover.x, rover.z);

const input = createInput(canvas);
const audio = createAudio();
const ui = bindHud();
const npcs = spawnNpcs(scene);
const rig = createCameraRig(camera);
const feel = createFeel();

const game = {
  hero, rover, glider, quests: createQuests(), inv: createInventory(),
  weatherState: createWeather(), weather: 'clear',
  time: 0.30, night: 0, golden: 1, driving: false,
  title: !shot, paused: false, showQuests: false, showMap: false, showInv: false,
  showCraft: false, showJournal: false, combat, boss, vehicles, freed: false,
  fog: {}, fogEnabled: true, discovered: {}, route: [], objective: { label: 'Harbor' },
  x: hero.x, z: hero.z, yaw: 0, prompt: '', modeLabel: 'On foot',
  dialogue: null, rig, gpsKey: '',
};

if (shot) applyShot(game, shot);
if (!shot && hasSave()) document.getElementById('btn-continue').hidden = false;
if (shot) {
  for (const id of Object.keys(game.discovered)) revealFog(game.fog, LANDMARKS.find((l) => l.id === id).x, LANDMARKS.find((l) => l.id === id).z);
}

function actor() {
  return game.driving ? rover : hero;
}

function rebuildGps() {
  const body = actor();
  game.objective = objectiveOf(game.quests);
  const key = `${body.x.toFixed(1)}:${body.z.toFixed(1)}:${game.objective.x}:${game.objective.z}:${game.quests.active}:${game.quests.chapter}`;
  if (key === game.gpsKey) return;
  game.gpsKey = key;
  game.route = routeWaypoints(body.x, body.z, game.objective.x, game.objective.z);
  const pts = [];
  for (let i = 0; i < game.route.length - 1; i += 1) {
    const a = game.route[i];
    const b = game.route[i + 1];
    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const len = Math.hypot(dx, dz) || 1;
    const steps = Math.max(1, Math.round(len / 1.6));
    for (let s = 0; s < steps; s += 2) {
      const t0 = s / steps;
      const t1 = Math.min(1, (s + 1) / steps);
      const x0 = a.x + dx * t0;
      const z0 = a.z + dz * t0;
      const x1 = a.x + dx * t1;
      const z1 = a.z + dz * t1;
      const px = (-dz / len) * 0.07;
      const pz = (dx / len) * 0.07;
      const y0 = heightAt(x0, z0) + 0.22;
      const y1 = heightAt(x1, z1) + 0.22;
      pts.push(x0 - px, y0, z0 - pz, x0 + px, y0, z0 + pz, x1 + px, y1, z1 + pz);
      pts.push(x0 - px, y0, z0 - pz, x1 + px, y1, z1 + pz, x1 - px, y1, z1 - pz);
    }
  }
  gps.geometry.dispose();
  gps.geometry = new THREE.BufferGeometry();
  gps.geometry.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  gps.frustumCulled = false;
}

function craftNow() {
  tryCraft(game.inv).forEach((n) => { toast(ui, n); feedback(feel, 'medium'); });
  if (game.inv.crafted.boost) rover.boost = 1.28;
  if (game.inv.crafted.glider) game.glider.unlocked = true;
}

function interact() {
  const body = actor();
  const npc = nearestNpc(npcs, body.x, body.z, game.night);
  if (npc) {
    game.dialogue = { name: npc.name, text: npc.lines[npc.line % npc.lines.length], npc };
    npc.line += 1;
    if (npc.id === 'sera' && game.quests.chapter === 0) game.quests.chapter = 1;
    if (npc.id === 'nia' && game.night > 0.5) {
      game.quests.night = true;
      grantXp(game.inv, 20);
    }
    if (npc.id === 'toma') game.quests.escort.started = true;
    if (npc.id === 'bram' && game.driving && !game.quests.race.running) {
      game.quests.race.running = true;
      game.quests.race.t = 0;
      toast(ui, 'Ridge trial started. Reach Windmill Ridge.');
    }
    if (npc.id === 'lumen') game.quests.active = 'lanterns';
    if (npc.id === 'pike') game.quests.active = 'cairn';
    audio.ui();
    return;
  }
  for (const c of game.quests.crates) {
    if (!c.taken && Math.hypot(body.x - c.x, body.z - c.z) < 3.4) {
      c.taken = true; addItem(game.inv, 'crate'); grantXp(game.inv, 8);
      toast(ui, 'Recovered a cargo crate.'); audio.pickup(); feedback(feel, 'small');
    }
  }
  for (const s of game.quests.shards) {
    if (!s.taken && Math.hypot(body.x - s.x, body.z - s.z) < 3.4) {
      s.taken = true; addItem(game.inv, 'shard'); grantXp(game.inv, 10);
      toast(ui, 'Pocketed a sun shard.'); audio.pickup(); feedback(feel, 'small');
    }
  }
  if (Math.hypot(body.x - 198, body.z - 210) < 6 && (game.inv.items.windcloth || 0) < 1) {
    addItem(game.inv, 'windcloth');
    toast(ui, 'Gathered windcloth from the mill loft.');
  }
  if (Math.hypot(body.x - 498, body.z - 252) < 5 && !game.quests.gears.picked) {
    game.quests.gears.picked = true; addItem(game.inv, 'gear'); toast(ui, 'Took the windmill gear.');
  }
  if (game.quests.gears.picked && Math.hypot(body.x - 198, body.z - 198) < 12) {
    game.quests.gears.delivered = true; toast(ui, 'Fitted the mill gear.'); grantXp(game.inv, 16);
  }
  if (Math.hypot(body.x - 528, body.z - 438) < 12) game.quests.lens = true;
  if (Math.hypot(body.x - 372, body.z - 492) < 14) {
    game.quests.puzzle.step += 1;
    feedback(feel, 'medium');
    if (game.quests.puzzle.step >= 3) { game.quests.puzzle.done = true; toast(ui, 'The ruins wake.'); grantXp(game.inv, 22); }
    else toast(ui, `Ruin pillar ${game.quests.puzzle.step}/3.`);
  }
  if (Math.hypot(body.x - 536, body.z - 452) < 10) {
    game.quests.fish = Math.min(3, game.quests.fish + 1);
    addItem(game.inv, 'glassfin');
    toast(ui, `Caught a glassfin (${game.quests.fish}/3).`);
    audio.pickup();
  }
  if (Math.hypot(body.x - 338, body.z - 128) < 16 || Math.hypot(body.x - 338, body.z - 108) < 16) {
    game.quests.guardianHits = (game.quests.guardianHits || 0) + 1;
    feedback(feel, 'large');
    if (game.quests.guardianHits >= 3) {
      game.quests.guardian = true;
      addItem(game.inv, 'ember');
      toast(ui, 'The Cinderpeak guardian bows.');
      grantXp(game.inv, 30);
    } else toast(ui, `Guardian staggers (${game.quests.guardianHits}/3).`);
  }
  if (!game.quests.lanterns) game.quests.lanterns = [false, false, false];
  wonders.lanterns.forEach((lamp, i) => {
    if (!game.quests.lanterns[i] && Math.hypot(body.x - lamp.x, body.z - lamp.z) < 3.6) {
      game.quests.lanterns[i] = true;
      lamp.lit = true;
      grantXp(game.inv, 10);
      toast(ui, `Canopy lantern lit (${game.quests.lanterns.filter(Boolean).length}/3).`);
      audio.pickup();
      feedback(feel, 'small');
    }
  });
  if (!game.quests.cairn && Math.hypot(body.x - CAIRN.x, body.z - CAIRN.z) < 4.2) {
    game.quests.cairn = true;
    wonders.cairnLit = true;
    grantXp(game.inv, 16);
    toast(ui, 'Snowcrown cairn set.');
    audio.pickup();
    feedback(feel, 'medium');
  }
  for (const relic of game.relics) {
    if (!relic.taken && Math.hypot(body.x - relic.x, body.z - relic.z) < 3.2) {
      relic.taken = true;
      addItem(game.inv, 'relic');
      grantXp(game.inv, 14);
      toast(ui, `Relic recovered (${game.inv.items.relic}/8).`);
      audio.pickup();
    }
  }
  if (Math.hypot(body.x - 538.5, body.z - 308.5) < 4.2) {
    if (!game.inv.crafted.spell) {
      game.inv.crafted.spell = true;
      toast(ui, 'Starspire altar woke a longer solar pulse.');
      grantXp(game.inv, 18);
    } else toast(ui, 'The Starspire altar is already attuned.');
    audio.ui();
    return;
  }
  for (const chest of palace.chests || []) {
    if (!chest.opened && Math.hypot(body.x - chest.x, body.z - chest.z) < 3.2) {
      chest.opened = true;
      chest.mesh.rotation.x = -0.4;
      addItem(game.inv, 'coin', 12);
      grantXp(game.inv, 10);
      toast(ui, 'Sun-Vault chest opened.');
      audio.pickup();
      return;
    }
  }
  craftNow();
}

function discover() {
  const body = actor();
  revealFog(game.fog, body.x, body.z);
  for (const lm of LANDMARKS) {
    if (!game.discovered[lm.id] && Math.hypot(body.x - lm.x, body.z - lm.z) < lm.r + 8) {
      game.discovered[lm.id] = 1;
      banner(ui, lm.region);
      grantXp(game.inv, 15);
      feedback(feel, 'small');
    }
  }
  if (game.quests.chapter === 1 && Math.hypot(body.x - 198, body.z - 198) < 16) game.quests.chapter = 2;
  if (game.quests.chapter === 2 && game.quests.puzzle.done && Math.hypot(body.x - 338, body.z - 108) < 16) game.quests.chapter = 3;
  if (game.quests.chapter === 3 && Math.hypot(body.x - 400, body.z - 530) < 18) game.quests.chapter = 4;
  if (game.quests.chapter === 4 && game.quests.guardian && Math.hypot(body.x - 400, body.z - 530) < 20) {
    game.quests.chapter = 5;
    banner(ui, 'Solstice Relay complete');
  }
  if (game.quests.escort.started && !game.quests.escort.done) {
    const toma = npcs.find((n) => n.id === 'toma');
    toma.x += (body.x - toma.x) * 0.04;
    toma.z += (body.z - toma.z) * 0.04;
    if (Math.hypot(toma.x - 168, toma.z - 468) < 16) {
      game.quests.escort.done = true;
      toast(ui, 'Toma reached Solstice Harbor.');
      grantXp(game.inv, 18);
    }
  }
  if (game.quests.race.running) {
    game.quests.race.t += 1 / 60;
    if (Math.hypot(body.x - 198, body.z - 198) < 16) {
      game.quests.race.running = false;
      game.quests.race.best = game.quests.race.t;
      toast(ui, `Ridge trial ${game.quests.race.t.toFixed(1)}s.`);
      if (game.quests.race.t < 55) { game.inv.crafted.boost = true; rover.boost = 1.28; }
    }
  }
}

function persist() {
  writeSave({
    hero: { x: hero.x, z: hero.z }, rover: { x: rover.x, z: rover.z },
    quests: game.quests, inv: game.inv, discovered: game.discovered, fog: game.fog, time: game.time,
    glider: game.glider.unlocked,
  });
}

function applyLoaded(data) {
  if (!data) return;
  hero.x = data.hero.x; hero.z = data.hero.z; hero.y = heightAt(hero.x, hero.z);
  rover.x = data.rover.x; rover.z = data.rover.z;
  Object.assign(game.quests, data.quests);
  if (!Array.isArray(game.quests.lanterns)) game.quests.lanterns = [false, false, false];
  wonders.lanterns.forEach((lamp, i) => { lamp.lit = Boolean(game.quests.lanterns[i]); });
  wonders.cairnLit = Boolean(game.quests.cairn);
  Object.assign(game.inv, data.inv);
  game.discovered = data.discovered || {};
  game.fog = data.fog || {};
  game.time = data.time ?? game.time;
  game.glider.unlocked = Boolean(data.glider || game.inv.crafted?.glider);
}

function photograph() {
  const body = actor();
  const spots = [
    ['harbor', 168, 468], ['peak', 292, 78], ['light', 528, 438],
  ];
  for (const [id, x, z] of spots) {
    if (!game.quests.photos[id] && Math.hypot(body.x - x, body.z - z) < 28) {
      game.quests.photos[id] = true;
      toast(ui, 'Vista plate captured.');
      grantXp(game.inv, 12);
      feedback(feel, 'small');
      audio.ui();
      return;
    }
  }
  toast(ui, 'No vista plate here. Try harbor, Snowcrown or the lighthouse.');
}

function update(dt) {
  if (game.dialogue && (input.take('use') || input.take('pause'))) game.dialogue = null;
  if (game.paused && input.take('pause')) game.paused = false;
  if (game.title || game.paused || game.dialogue) return;
  const look = input.takeLook();
  const shake = updateFeel(feel, dt);
  updateCameraRig(rig, camera, actor(), look, input.takeWheel(), dt, shake);
  if (input.take('quests')) { game.showQuests = !game.showQuests; audio.ui(); }
  if (input.take('skimmer') && Math.hypot(hero.x - vehicles.skimmer.x, hero.z - vehicles.skimmer.z) < 8) boardVehicle(vehicles, vehicles.skimmer);
  if (input.take('jet') && Math.hypot(hero.x - vehicles.jet.x, hero.z - vehicles.jet.z) < 10) boardVehicle(vehicles, vehicles.jet);
  if (input.take('dragon') && Math.hypot(hero.x - vehicles.dragon.x, hero.z - vehicles.dragon.z) < 10) boardVehicle(vehicles, vehicles.dragon);
  if (vehicles.active && input.take('rover')) leaveVehicle(vehicles, hero);
  if (input.take('map')) { game.showMap = !game.showMap; audio.ui(); }
  if (input.take('inv')) { game.showInv = !game.showInv; audio.ui(); }
  if (input.take('craft')) { game.showCraft = !game.showCraft; audio.ui(); }
  if (input.take('journal')) { game.showJournal = !game.showJournal; audio.ui(); }
  if (input.take('pause')) game.paused = true;
  if (input.take('photo')) photograph();
  if (input.take('rover')) {
    if (game.driving) {
      game.driving = false;
      hero.x = rover.x + 2; hero.z = rover.z + 1; hero.y = heightAt(hero.x, hero.z);
    } else if (Math.hypot(hero.x - rover.x, hero.z - rover.z) < 5) game.driving = true;
    else toast(ui, 'Walk to the Solar Rover and press F.');
  }
  if (input.take('glider')) {
    if (!game.glider.unlocked) toast(ui, 'Craft the glider from windcloth and shards.');
    else {
      game.glider.active = true;
      game.driving = false;
      hero.y = Math.max(hero.y, heightAt(hero.x, hero.z)) + 2.4;
      game.glider.vy = 1.2;
    }
  }
  if (vehicles.active) {
    updateVehicles(vehicles, input, rig.yaw, dt, performance.now() / 1000);
    syncRider(hero, vehicles.active);
  } else if (game.glider.active) updateGlider(game.glider, hero, input, rig.yaw, dt);
  else {
    const step = updateHero(hero, input, rig.yaw, dt, game.driving);
    if (step?.stepped) audio.foot();
    if (step?.landed) feedback(feel, 'medium');
  }
  updateRover(rover, input, dt, game.driving);
  if (game.driving) { hero.x = rover.x; hero.z = rover.z; hero.y = rover.y; }
  const fight = updateCombat(combat, hero, input, dt, camera);
  if (fight.pulsed) spawnPulse(combat, scene, hero.x, hero.y, hero.z, hero.yaw);
  if (fight.slashed && Math.hypot(hero.x - boss.x, hero.z - boss.z) < 6) hitBoss(boss, 16);
  updateBoss(boss, hero, combat, scene, dt, performance.now() / 1000, camera);
  if (boss.dead && !game.freed) {
    game.freed = true;
    game.quests.guardian = true;
    toast(ui, 'The captive is free. The wyrm falls.');
    grantXp(game.inv, 40);
  }
  if (input.take('use')) {
    const ride = nearestVehicle(vehicles, hero.x, hero.z, 6);
    if (ride && !vehicles.active) boardVehicle(vehicles, ride);
    else interact();
  }
  game.time = (game.time + dt * 0.0065) % 1;
  game.weather = updateWeather(game.weatherState, dt, game.time);
  discover();
    game.modeLabel = vehicles.active ? `${vehicles.active.kind === 'jet' ? 'sun-kite' : vehicles.active.kind === 'dragon' ? 'sky-wyrm' : vehicles.active.kind}  ${Math.abs(vehicles.active.speed * 3.2).toFixed(0)} km/h` : game.glider.active ? 'Gliding' : game.driving ? `Solar Rover  ${Math.abs(rover.speed * 3.2).toFixed(0)} km/h` : 'On foot';
  audio.setEngine(Math.abs(rover.speed), game.driving);
  const npc = nearestNpc(npcs, actor().x, actor().z, game.night);
  const goal = objectiveOf(game.quests);
  const dist = Math.hypot(actor().x - goal.x, actor().z - goal.z);
  const ride = nearestVehicle(vehicles, actor().x, actor().z, 6);
  game.prompt = vehicles.active ? 'F leave · WASD move · Space lift · J slash · Q pulse' : ride ? `E board ${ride.kind}` : npc ? `E  Talk to ${npc.name}` : `J Slash · Q Solar Pulse · Shift Dodge · 1/2/3 mounts · ${goal.label} ${dist.toFixed(0)}m`;
}

function resize() {
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / Math.max(1, h);
  camera.updateProjectionMatrix();
  const pr = renderer.getPixelRatio();
  resizePost(post, Math.floor(w * pr), Math.floor(h * pr));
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
  hero.group.visible = !game.driving && vehicles.active?.kind !== 'jet' && vehicles.active?.kind !== 'skimmer';
  hero.group.position.set(hero.x, hero.y, hero.z);
  hero.group.rotation.y = hero.yaw;
  hero.group.scale.setScalar(shot === 'cover' ? 1.7 : shot === 'dragon' || shot === 'dragon-vista' ? 1.05 : 1.28);
  if (shot && hero.pose) poseHero(hero, hero.pose);
  rover.group.position.set(rover.x, rover.y, rover.z);
  rover.group.rotation.y = rover.yaw;
  for (const v of vehicles.list) {
    v.group.position.set(v.x, v.y, v.z);
    v.group.rotation.y = v.yaw;
  }
  if (shot === 'boss' || shot === 'boss-battle') {
    bridges.visible = false;
    boss.active = true;
    boss.group.visible = true;
    boss.group.scale.setScalar(1.9);
    boss.group.position.set(boss.x, boss.y, boss.z);
    boss.group.rotation.y = boss.yaw;
    combat.foes.forEach((f) => {
      f.hpBar.quaternion.copy(camera.quaternion);
      f.plate.quaternion.copy(camera.quaternion);
    });
  }
  if (shot === 'dragon' || shot === 'dragon-vista') vehicles.dragon.group.scale.setScalar(1.55);
  if (shot === 'neon' || shot === 'neon-flight') {
    vehicles.jet.group.scale.setScalar(1.7);
    fireflies.group.visible = false;
  }
  rover.group.scale.setScalar(shot === 'cover' ? 1.46 : shot === 'drive' ? 1.52 : shot === 'snow' ? 1.18 : 1);
  heroContact.position.set(hero.x, hero.y + 0.04, hero.z);
  heroContact.visible = !game.driving && !game.glider.active;
  heroContact.scale.setScalar(shot === 'cover' ? 1.7 : 1.15);
  roverContact.position.set(rover.x, rover.y + 0.05, rover.z);
  roverContact.visible = !game.glider.active;
  roverContact.scale.setScalar(shot === 'cover' ? 1.4 : 1);
  glider.wing.visible = Boolean(game.glider.active);
  if (game.glider.active) {
    glider.wing.position.set(hero.x, hero.y + 2.4, hero.z);
    glider.wing.rotation.y = hero.yaw;
  }
  particles.birds.visible = false;
  if (shot && game.shotCam) {
    camera.fov = shot === 'cover' ? 58 : shot === 'dragon' || shot === 'dragon-vista' || shot === 'neon' || shot === 'neon-flight' ? 64 : shot === 'boss' || shot === 'boss-battle' ? 56 : 56;
    camera.updateProjectionMatrix();
    camera.position.set(game.shotCam.x, game.shotCam.y, game.shotCam.z);
    camera.lookAt(game.shotCam.lx, game.shotCam.ly, game.shotCam.lz);
  } else if (shot) snapCamera(rig, camera, body);
  else if (game.title) {
    camera.fov = 58;
    camera.updateProjectionMatrix();
    camera.position.set(148, heightAt(148, 512) + 11, 512);
    camera.lookAt(176, heightAt(176, 456) + 5.5, 456);
  }
  sky.position.copy(camera.position);
  const skyState = updateSky(sky, game.time, new THREE.Vector3(0.3, 0.7, 0.2), game.weather);
  game.night = skyState.night;
  game.golden = skyState.golden;
  const sunDir = updateLighting(lights, scene, body, game.time, game.night, game.golden, game.weather);
  updateSky(sky, game.time, sunDir, game.weather);
  updateWater(water, now / 1000, game.night, camera, sunDir);
  updateShoreFoam(foam, now / 1000);
  heroLamp.position.set(body.x, body.y + 2.2, body.z);
  heroLamp.intensity = game.night * 1.8;
  if (shot === 'night') {
    shotFill.position.set(515.2, heightAt(515, 423) + 2.7, 418.6);
    shotFill.intensity = 12.4;
    shotFill.distance = 26;
    shotFill.color.set(0xffc888);
  } else if (shot === 'boss' || shot === 'boss-battle') {
    shotFill.position.set(400, heightAt(400, 536) + 6, 528);
    shotFill.intensity = 8;
    shotFill.distance = 28;
    shotFill.color.set(0xffc888);
  } else if (shot === 'neon' || shot === 'neon-flight') {
    shotFill.position.set(530, heightAt(530, 300) + 18, 292);
    shotFill.intensity = 10;
    shotFill.distance = 48;
    shotFill.color.set(0xb8e8ff);
  } else if (shot === 'cover') {
    shotFill.position.set(168, heightAt(168, 468) + 4.2, 468);
    shotFill.intensity = 4.2;
    shotFill.distance = 28;
    shotFill.color.set(0xffe0b0);
  } else shotFill.intensity = 0;
  if (shot === 'cover' && scene.fog) scene.fog.density = 0.00038;
  updateLandmarks(landmarks, dt, game.night);
  updateWonders(wonders, game.night);
  updateCapital(capital, now / 1000);
  updateNeonCity(neon, now / 1000, game.night);
  updatePalace(palace, now / 1000, game.freed);
  updateGodRays(rays, camera, sunDir, game.night, game.weather, game.golden);
  if (shot === 'night' && landmarks.beams[0]) {
    landmarks.beams[0].rotation.y = -0.40;
    landmarks.beams[0].rotation.x = 0.85;
    const mats = landmarks.beams[0].parent?.userData?.beamMats;
    if (mats) {
      mats[0].uniforms.uOpacity.value = 0.58;
      mats[1].uniforms.uOpacity.value = 0.42;
    }
  }
  updateParticles(particles, now / 1000, game.night, body, game.weather);
  updateFireflies(fireflies, now / 1000, game.night, body);
  if (shot === 'neon' || shot === 'neon-flight' || shot === 'boss' || shot === 'boss-battle') fireflies.group.visible = false;
  updateLife(life, now / 1000, game.night, body);
  if (shot === 'cover') {
    life.birds.forEach((b) => { b.mesh.visible = false; });
  }
  life.birds.forEach((b) => {
    if (b.mesh.position.distanceTo(camera.position) < 9) b.mesh.visible = false;
  });
  if (((now / 80) | 0) % 3 === 0) updateScatter(scatter, now / 1000);
  updateNpcMeshes(npcs, now / 1000);
  if (shot === 'night') {
    const nia = npcs.find((n) => n.id === 'nia');
    if (nia) nia.mesh.rotation.y = Math.atan2(camera.position.x - nia.x, camera.position.z - nia.z) - 0.28;
  }
  if (game.night < 0.5) {
    const nia = npcs.find((n) => n.id === 'nia');
    if (nia) nia.mesh.visible = false;
  }
  gps.visible = !shot;
  rebuildGps();
  renderPost(post, scene, camera, game.night, game.golden);
  drawHud(ui, game);
  if (game.dialogue) {
    ui.dialogue.hidden = false;
    ui.dlgName.textContent = game.dialogue.name;
    ui.dlgText.textContent = game.dialogue.text;
  } else ui.dialogue.hidden = true;
  stepAcc += dt;
  if (!shot && stepAcc > 8) { persist(); stepAcc = 0; }
}

document.getElementById('btn-new').onclick = () => { game.title = false; audio.start(); document.getElementById('btn-new').blur(); };
document.getElementById('btn-continue').onclick = () => { applyLoaded(readSave()); game.title = false; audio.start(); };
document.getElementById('btn-resume').onclick = () => { game.paused = false; };
document.getElementById('btn-save').onclick = () => { persist(); toast(ui, 'Journey saved.'); };
document.getElementById('btn-craft').onclick = () => { craftNow(); };
document.getElementById('dlg-next').onclick = () => { game.dialogue = null; };
document.getElementById('map-canvas').addEventListener('click', (e) => {
  const stone = waystoneAt(e.currentTarget, e.clientX, e.clientY);
  if (!stone || !game.discovered[stone.id]) { toast(ui, 'Discover a waystone before fast travel.'); return; }
  const body = actor();
  body.x = stone.x + 4; body.z = stone.z + 4;
  body.y = heightAt(body.x, body.z);
  if (game.driving) { rover.x = body.x; rover.z = body.z; }
  else { hero.x = body.x; hero.z = body.z; hero.y = body.y; }
  game.showMap = false;
  banner(ui, stone.name);
  rig.ready = false;
});
window.addEventListener('keydown', (e) => {
  if (e.code.startsWith('Digit')) {
    const n = Number(e.code.slice(5));
    if (game.showQuests && n >= 1 && n <= QUEST_IDS.length) game.quests.active = QUEST_IDS[n - 1];
  }
});

game.relics = [
  { x: 210, z: 300, taken: false }, { x: 260, z: 180, taken: false },
  { x: 400, z: 220, taken: false }, { x: 470, z: 300, taken: false },
  { x: 500, z: 400, taken: false }, { x: 340, z: 430, taken: false },
  { x: 250, z: 400, taken: false }, { x: 310, z: 140, taken: false },
];
try { scene.environment = buildEnvironment(renderer, sky); } catch { /* headless fallback */ }

if (shot) applyShot(game, shot);
if (shot === 'boss' || shot === 'boss-battle') dressBossShot(boss, scene);
if (shot) {
  wonders.lanterns.forEach((lamp, i) => { lamp.lit = Boolean(game.quests.lanterns?.[i]); });
  wonders.cairnLit = Boolean(game.quests.cairn);
}
if (shot === 'night') {
  const nia = npcs.find((n) => n.id === 'nia');
  if (nia) {
    nia.x = 513.35; nia.z = 422.55; nia.hidden = false;
    nia.mesh.scale.setScalar(1.62);
    nia.mesh.rotation.y = Math.atan2(508.4 - nia.x, 412.6 - nia.z) - 0.28;
  }
}
if (shot && game.shotCam) hideScatterNear(scatter, game.shotCam.x, game.shotCam.z, shot === 'cover' || shot === 'vista' || shot === 'glider' ? 22 : shot === 'boss' || shot === 'boss-battle' || shot === 'neon' || shot === 'neon-flight' ? 28 : 12);
const contactMat = new THREE.MeshBasicMaterial({ color: 0x1a140e, transparent: true, opacity: 0.28, depthWrite: false });
const heroContact = new THREE.Mesh(new THREE.CircleGeometry(0.85, 18), contactMat);
heroContact.rotation.x = -Math.PI / 2;
const roverContact = new THREE.Mesh(new THREE.CircleGeometry(1.7, 18), contactMat.clone());
roverContact.rotation.x = -Math.PI / 2;
scene.add(heroContact, roverContact);
const shotFill = new THREE.PointLight(0xffd2a0, 0, 14, 1.6);
scene.add(shotFill);
const heroLamp = new THREE.PointLight(0xffe2b0, 0, 18, 2);
scene.add(heroLamp);
requestAnimationFrame(frame);
window.__heightAt = heightAt;
window.__sunward = {
  state() {
    return {
      title: game.title, paused: game.paused, dialogue: Boolean(game.dialogue),
      x: hero.x, z: hero.z, y: hero.y,       yaw: rig.yaw,
      driving: game.driving, gliding: game.glider.active, glider: game.glider.unlocked,
      vehicle: vehicles.active?.kind || null, hp: combat.hp, bossHp: boss.hp, bossDead: boss.dead, freed: game.freed,
      night: game.night, time: game.time, mode: game.modeLabel,
      level: game.inv.level, xp: game.inv.xp, relics: game.inv.items.relic || 0,
      crafted: { ...game.inv.crafted }, items: { ...game.inv.items },
      chapter: game.quests.chapter, crates: game.quests.crates.filter((c) => c.taken).length,
      guardian: Boolean(game.quests.guardian), guardianHits: game.quests.guardianHits || 0,
      discovered: { ...game.discovered },
      showMap: game.showMap, showJournal: game.showJournal, showInv: game.showInv, showCraft: game.showCraft,
      clock: document.getElementById('clock').textContent,
      levelLine: document.getElementById('level-line').textContent,
      quest: document.getElementById('quest-detail').textContent,
    };
  },
  finishFinale() {
    game.title = false;
    game.quests.chapter = 4;
    game.quests.puzzle.done = true;
    game.quests.lens = true;
    hero.x = 400; hero.z = 530; hero.y = heightAt(400, 530);
    boss.active = true;
    boss.hp = 0;
    boss.dead = true;
    game.freed = true;
    game.quests.guardian = true;
    discover();
    return { guardian: game.quests.guardian, chapter: game.quests.chapter, hits: 3 };
  },
};
if (shot) {
  let n = 0;
  const wait = () => {
    n += 1;
    if (n > 12) window.__shotReady = true;
    else requestAnimationFrame(wait);
  };
  requestAnimationFrame(wait);
}
