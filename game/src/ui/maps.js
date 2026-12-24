// Minimap and full world map with fog of war, roads, GPS route and waystones.

import { LANDMARKS, ROADS, WORLD, biomeAt } from '../world/terrain.js';

const RGB = {
  water: '#1a6f8a', beach: '#e2c57a', road: '#6b5a4a', snow: '#e8eef4',
  volcano: '#6a3028', highland: '#8a8048', forest: '#1f7a38', marsh: '#3a6b58', meadow: '#5ea044',
};

export function paintMap(canvas, state, full) {
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  ctx.fillStyle = '#0b3a4a';
  ctx.fillRect(0, 0, w, h);
  const step = full ? 5 : 7;
  for (let z = 0; z < WORLD; z += step) {
    for (let x = 0; x < WORLD; x += step) {
      const seen = state.fog[`${(x / 24) | 0},${(z / 24) | 0}`];
      ctx.fillStyle = seen || full === false && !state.fogEnabled ? (RGB[biomeAt(x, z)] || '#5ea044') : '#102028';
      if (!state.fogEnabled) ctx.fillStyle = RGB[biomeAt(x, z)] || '#5ea044';
      else if (seen) ctx.fillStyle = RGB[biomeAt(x, z)] || '#5ea044';
      else ctx.fillStyle = '#13202a';
      ctx.fillRect((x / WORLD) * w, (z / WORLD) * h, (step / WORLD) * w + 1, (step / WORLD) * h + 1);
    }
  }
  ctx.strokeStyle = 'rgba(255,220,120,.85)';
  ctx.lineWidth = full ? 2 : 1.2;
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
    ctx.lineWidth = full ? 3 : 2;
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
}

export function revealFog(fog, x, z) {
  const cx = (x / 24) | 0;
  const cz = (z / 24) | 0;
  for (let dz = -2; dz <= 2; dz += 1) {
    for (let dx = -2; dx <= 2; dx += 1) fog[`${cx + dx},${cz + dz}`] = 1;
  }
}
