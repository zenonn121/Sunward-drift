// Live HUD: quest tracker, quest log, minimap, GPS hint, full world map, help.

import { LANDMARKS, PATHS, ROADS, WORLD, biomeAt, heightAt, SEA } from './world.js';
import { cratesFound, shardsFound, trackerText } from './quests.js';

const BIOME_RGB = {
  water: '#1a6f8a',
  sand: '#e2c57a',
  road: '#6b5a4a',
  path: '#8a6840',
  bridge: '#9a7848',
  cinder: '#4a302c',
  ridge: '#8a8048',
  jungle: '#1f7a38',
  marsh: '#3a6b58',
  meadow: '#5ea044',
};

function paintMap(canvas, state, full) {
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  ctx.fillStyle = '#0b3a4a';
  ctx.fillRect(0, 0, w, h);
  const step = full ? 4 : 6;
  for (let z = 0; z < WORLD; z += step) {
    for (let x = 0; x < WORLD; x += step) {
      const b = biomeAt(x, z);
      ctx.fillStyle = BIOME_RGB[b] || '#5ea044';
      ctx.fillRect((x / WORLD) * w, (z / WORLD) * h, (step / WORLD) * w + 1, (step / WORLD) * h + 1);
    }
  }
  ctx.strokeStyle = 'rgba(255, 220, 120, 0.85)';
  ctx.lineWidth = full ? 2 : 1.2;
  for (const [a, b] of ROADS) {
    const A = LANDMARKS.find((l) => l.id === a);
    const B = LANDMARKS.find((l) => l.id === b);
    ctx.beginPath();
    ctx.moveTo((A.x / WORLD) * w, (A.z / WORLD) * h);
    ctx.lineTo((B.x / WORLD) * w, (B.z / WORLD) * h);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(180, 140, 80, 0.7)';
  ctx.setLineDash([3, 3]);
  for (const [a, b] of PATHS) {
    const A = LANDMARKS.find((l) => l.id === a);
    const B = LANDMARKS.find((l) => l.id === b);
    ctx.beginPath();
    ctx.moveTo((A.x / WORLD) * w, (A.z / WORLD) * h);
    ctx.lineTo((B.x / WORLD) * w, (B.z / WORLD) * h);
    ctx.stroke();
  }
  ctx.setLineDash([]);
  if (state.route && state.route.length > 1) {
    ctx.strokeStyle = '#ffe066';
    ctx.lineWidth = full ? 3 : 2;
    ctx.beginPath();
    ctx.moveTo((state.route[0].x / WORLD) * w, (state.route[0].z / WORLD) * h);
    for (const p of state.route) ctx.lineTo((p.x / WORLD) * w, (p.z / WORLD) * h);
    ctx.stroke();
  }
  for (const lm of LANDMARKS) {
    const x = (lm.x / WORLD) * w;
    const y = (lm.z / WORLD) * h;
    ctx.fillStyle = '#fff4c8';
    ctx.beginPath();
    ctx.arc(x, y, full ? 5 : 3.2, 0, Math.PI * 2);
    ctx.fill();
    if (full) {
      ctx.fillStyle = '#102028';
      ctx.font = '12px Trebuchet MS, sans-serif';
      ctx.fillText(lm.name, x + 7, y + 4);
    }
  }
  const px = (state.x / WORLD) * w;
  const pz = (state.z / WORLD) * h;
  ctx.fillStyle = '#ff5a3c';
  ctx.beginPath();
  ctx.arc(px, pz, full ? 6 : 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(px, pz);
  ctx.lineTo(px + Math.sin(state.yaw) * 10, pz + Math.cos(state.yaw) * 10);
  ctx.stroke();
}

export function bindHud() {
  return {
    tracker: document.getElementById('tracker'),
    clock: document.getElementById('clock'),
    mode: document.getElementById('mode'),
    prompt: document.getElementById('prompt'),
    toast: document.getElementById('toast'),
    questLog: document.getElementById('quest-log'),
    questList: document.getElementById('quest-list'),
    worldMap: document.getElementById('world-map'),
    help: document.getElementById('help'),
    title: document.getElementById('title'),
    mini: document.getElementById('minimap'),
    mapCanvas: document.getElementById('map-canvas'),
    compass: document.getElementById('compass'),
  };
}

function project(mvp, x, y, z, w, h) {
  const cx = mvp[0] * x + mvp[4] * y + mvp[8] * z + mvp[12];
  const cy = mvp[1] * x + mvp[5] * y + mvp[9] * z + mvp[13];
  const cw = mvp[3] * x + mvp[7] * y + mvp[11] * z + mvp[15];
  if (cw <= 0.1) return null;
  return { x: (cx / cw * 0.5 + 0.5) * w, y: (1 - (cy / cw * 0.5 + 0.5)) * h };
}

export function drawLabels(game, mvp) {
  const canvas = document.getElementById('labels');
  const ctx = canvas.getContext('2d');
  const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
  const w = Math.floor(canvas.clientWidth * dpr);
  const h = Math.floor(canvas.clientHeight * dpr);
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }
  ctx.clearRect(0, 0, w, h);
  if (game.showMap || game.showQuests || game.title) return;
  ctx.font = `${Math.round(13 * dpr)}px Trebuchet MS, sans-serif`;
  ctx.textAlign = 'center';
  for (const lm of LANDMARKS) {
    const y = Math.max(heightAt(lm.x, lm.z), SEA) + (lm.kind === 'lighthouse' ? 26 : lm.kind === 'observatory' ? 18 : 12);
    const p = project(mvp, lm.x, y, lm.z, w, h);
    if (!p) continue;
    ctx.fillStyle = 'rgba(8,16,22,0.55)';
    const tw = ctx.measureText(lm.name).width;
    ctx.fillRect(p.x - tw / 2 - 6 * dpr, p.y - 14 * dpr, tw + 12 * dpr, 18 * dpr);
    ctx.fillStyle = '#ffe7a0';
    ctx.fillText(lm.name, p.x, p.y);
  }
}

export function drawHud(ui, game) {
  ui.tracker.textContent = trackerText(game.quests);
  const hours = Math.floor(game.time * 24);
  const mins = Math.floor((game.time * 24 - hours) * 60);
  const night = game.time > 0.72 || game.time < 0.22;
  ui.clock.textContent = `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')} · ${night ? 'Night' : 'Day'}`;
  ui.mode.textContent = game.driving ? `Solar Rover  ${game.speed.toFixed(0)} km/h` : 'On foot';
  ui.prompt.textContent = game.prompt;
  ui.compass.textContent = game.objective.label;
  paintMap(ui.mini, game, false);
  if (game.showMap) paintMap(ui.mapCanvas, game, true);
  ui.questLog.hidden = !game.showQuests;
  ui.worldMap.hidden = !game.showMap;
  ui.help.hidden = !game.showHelp;
  if (game.showQuests) {
    const q = game.quests;
    ui.questList.innerHTML = '';
    for (const id of ['relay', 'crates', 'shards', 'gears', 'lens']) {
      const item = q.log[id];
      const li = document.createElement('li');
      li.className = q.active === id ? 'active' : item.state;
      let extra = '';
      if (id === 'crates') extra = ` (${cratesFound(q)}/5)`;
      if (id === 'shards') extra = ` (${shardsFound(q)}/4)`;
      if (id === 'relay') extra = ` (${Math.min(q.relayStep, 6)}/6)`;
      li.innerHTML = `<strong>${item.title}</strong>${extra}<span>${item.detail}</span>`;
      ui.questList.appendChild(li);
    }
  }
}

export function toast(ui, text) {
  ui.toast.textContent = text;
  ui.toast.classList.add('show');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => ui.toast.classList.remove('show'), 2600);
}

export { heightAt, SEA };
