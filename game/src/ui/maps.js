// Minimap and full world map with fog of war, roads, GPS route and waystones.

import { LANDMARKS, ROADS, WORLD, biomeAt } from '../world/terrain.js';

const RGB = {
  water: '#1a7a96', beach: '#e8cc7e', road: '#7a6248', snow: '#eef3f8',
  volcano: '#7a3428', highland: '#9a8c4e', forest: '#22843c', marsh: '#3e7460', meadow: '#62b048',
};

export function paintMap(canvas, state, full) {
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  ctx.fillStyle = '#0b3a4a';
  ctx.fillRect(0, 0, w, h);
  const step = full ? 5 : 6;
  for (let z = 0; z < WORLD; z += step) {
    for (let x = 0; x < WORLD; x += step) {
      const seen = state.fog[`${(x / 24) | 0},${(z / 24) | 0}`];
      if (!state.fogEnabled) ctx.fillStyle = RGB[biomeAt(x, z)] || '#62b048';
      else if (seen) ctx.fillStyle = RGB[biomeAt(x, z)] || '#62b048';
      else ctx.fillStyle = '#13202a';
      ctx.fillRect((x / WORLD) * w, (z / WORLD) * h, (step / WORLD) * w + 1, (step / WORLD) * h + 1);
    }
  }
  ctx.strokeStyle = 'rgba(255,220,120,.9)';
  ctx.lineWidth = full ? 2.2 : 1.3;
  for (const [a, b] of ROADS) {
    const A = LANDMARKS.find((l) => l.id === a);
    const B = LANDMARKS.find((l) => l.id === b);
    ctx.beginPath();
    ctx.moveTo((A.x / WORLD) * w, (A.z / WORLD) * h);
    ctx.lineTo((B.x / WORLD) * w, (B.z / WORLD) * h);
    ctx.stroke();
  }
  if (state.route?.length > 1) {
    ctx.strokeStyle = '#ffe066';
    ctx.lineWidth = full ? 3.2 : 2.2;
    ctx.beginPath();
    ctx.moveTo((state.route[0].x / WORLD) * w, (state.route[0].z / WORLD) * h);
    for (const p of state.route) ctx.lineTo((p.x / WORLD) * w, (p.z / WORLD) * h);
    ctx.stroke();
  }
  for (const lm of LANDMARKS) {
    const x = (lm.x / WORLD) * w;
    const y = (lm.z / WORLD) * h;
    ctx.fillStyle = state.discovered[lm.id] ? '#fff4c8' : '#6a7a80';
    ctx.beginPath();
    ctx.arc(x, y, full ? 6 : 3.4, 0, Math.PI * 2);
    ctx.fill();
    if (state.discovered[lm.id]) {
      ctx.strokeStyle = '#7ad0ff';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(x, y, full ? 9 : 5, 0, Math.PI * 2);
      ctx.stroke();
    }
    if (full) {
      ctx.fillStyle = '#102028';
      ctx.font = '12px Trebuchet MS, sans-serif';
      ctx.fillText(lm.name, x + 8, y + 4);
    }
  }
  const px = (state.x / WORLD) * w;
  const pz = (state.z / WORLD) * h;
  ctx.fillStyle = '#ff5a3c';
  ctx.beginPath();
  ctx.arc(px, pz, full ? 6 : 4.2, 0, Math.PI * 2);
  ctx.fill();
}

export function revealFog(fog, x, z) {
  const cx = (x / 24) | 0;
  const cz = (z / 24) | 0;
  for (let dz = -2; dz <= 2; dz += 1) {
    for (let dx = -2; dx <= 2; dx += 1) fog[`${cx + dx},${cz + dz}`] = 1;
  }
}

export function waystoneAt(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  const x = ((clientX - rect.left) / rect.width) * WORLD;
  const z = ((clientY - rect.top) / rect.height) * WORLD;
  let best = null;
  let bestD = 28;
  for (const lm of LANDMARKS) {
    const d = Math.hypot(lm.x - x, lm.z - z);
    if (d < bestD) { bestD = d; best = lm; }
  }
  return best;
}
