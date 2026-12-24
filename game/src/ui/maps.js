// Painted world map: smoothed relief, soft fog edge, icons, unclipped labels and a legend.

import { LANDMARKS, ROADS, WORLD, biomeAt, heightAt } from '../world/terrain.js';
import { NPCS } from '../gameplay/npcs.js';

const RGB = {
  water: [22, 118, 156], beach: [236, 210, 132], road: [138, 108, 74], snow: [240, 245, 250],
  volcano: [128, 56, 42], highland: [162, 146, 82], forest: [36, 138, 64], marsh: [64, 120, 98], meadow: [104, 182, 76],
};

function shadeRgb(x, z, rgb) {
  const h = heightAt(x, z);
  const hx = heightAt(x + 5, z) - heightAt(x - 5, z);
  const hz = heightAt(x, z + 5) - heightAt(x, z - 5);
  const light = Math.max(0.58, Math.min(1.22, 0.94 - hx * 0.04 - hz * 0.022 + h * 0.0045));
  return [
    Math.max(0, Math.min(255, (rgb[0] * light) | 0)),
    Math.max(0, Math.min(255, (rgb[1] * light) | 0)),
    Math.max(0, Math.min(255, (rgb[2] * light) | 0)),
  ];
}

function paintField(size) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(size, size);
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const wx = (x / (size - 1)) * WORLD;
      const wz = (y / (size - 1)) * WORLD;
      const rgb = shadeRgb(wx, wz, RGB[biomeAt(wx, wz)] || RGB.meadow);
      const i = (y * size + x) * 4;
      img.data[i] = rgb[0];
      img.data[i + 1] = rgb[1];
      img.data[i + 2] = rgb[2];
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return canvas;
}

let fieldFull = null;
let fieldMini = null;

function field(full) {
  if (full) {
    if (!fieldFull) fieldFull = paintField(384);
    return fieldFull;
  }
  if (!fieldMini) fieldMini = paintField(160);
  return fieldMini;
}

function fogMask(state, size) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(size, size);
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const wx = (x / (size - 1)) * WORLD;
      const wz = (y / (size - 1)) * WORLD;
      const seen = state.fog[`${(wx / 24) | 0},${(wz / 24) | 0}`];
      const i = (y * size + x) * 4;
      img.data[i] = 8;
      img.data[i + 1] = 12;
      img.data[i + 2] = 18;
      img.data[i + 3] = seen ? 0 : 210;
    }
  }
  ctx.putImageData(img, 0, 0);
  return canvas;
}

export function paintMap(canvas, state, full) {
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(field(full), 0, 0, w, h);

  if (state.fogEnabled) {
    const mask = fogMask(state, full ? 192 : 80);
    ctx.save();
    ctx.filter = full ? 'blur(7px)' : 'blur(3px)';
    ctx.drawImage(mask, 0, 0, w, h);
    ctx.restore();
    const rim = document.createElement('canvas');
    rim.width = mask.width;
    rim.height = mask.height;
    const rctx = rim.getContext('2d');
    rctx.drawImage(mask, 0, 0);
    const rimImg = rctx.getImageData(0, 0, rim.width, rim.height);
    for (let i = 0; i < rimImg.data.length; i += 4) {
      const fogged = rimImg.data[i + 3] > 40;
      rimImg.data[i] = 255;
      rimImg.data[i + 1] = 214;
      rimImg.data[i + 2] = 120;
      rimImg.data[i + 3] = fogged ? 0 : 255;
    }
    rctx.putImageData(rimImg, 0, 0);
    ctx.save();
    ctx.globalCompositeOperation = 'source-over';
    ctx.filter = full ? 'blur(5px)' : 'blur(2px)';
    ctx.globalAlpha = 0.55;
    ctx.drawImage(rim, 0, 0, w, h);
    ctx.restore();
    ctx.save();
    ctx.filter = full ? 'blur(7px)' : 'blur(3px)';
    ctx.drawImage(mask, 0, 0, w, h);
    ctx.restore();
  }

  ctx.strokeStyle = 'rgba(255, 214, 120, 0.92)';
  ctx.lineWidth = full ? 3 : 1.6;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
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
    ctx.lineWidth = full ? 4 : 2.4;
    ctx.beginPath();
    ctx.moveTo((state.route[0].x / WORLD) * w, (state.route[0].z / WORLD) * h);
    for (const p of state.route) ctx.lineTo((p.x / WORLD) * w, (p.z / WORLD) * h);
    ctx.stroke();
  }

  const placed = [];
  for (const lm of LANDMARKS) {
    const x = (lm.x / WORLD) * w;
    const y = (lm.z / WORLD) * h;
    ctx.fillStyle = state.discovered[lm.id] ? '#fff6d0' : '#6a7a80';
    ctx.beginPath();
    ctx.arc(x, y, full ? 8 : 3.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#1a3040';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    if (state.discovered[lm.id]) {
      ctx.strokeStyle = '#7ad0ff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x, y, full ? 13 : 5.4, 0, Math.PI * 2);
      ctx.stroke();
    }
    if (full) {
      ctx.font = '600 22px Trebuchet MS, sans-serif';
      const label = lm.name;
      const tw = ctx.measureText(label).width;
      const pad = 28;
      let tx = x + 16;
      if (tx + tw > w - pad) tx = x - 16 - tw;
      tx = Math.max(pad, Math.min(w - pad - tw, tx));
      let ty = y + 6;
      for (const prev of placed) {
        if (Math.abs(prev.ty - ty) < 24 && Math.abs(prev.tx - tx) < 180) ty = prev.ty + 26;
      }
      ty = Math.max(pad + 8, Math.min(h - pad, ty));
      placed.push({ tx, ty });
      ctx.fillStyle = 'rgba(8,16,22,.78)';
      ctx.fillRect(tx - 5, ty - 18, tw + 10, 24);
      ctx.fillStyle = '#f7f1e4';
      ctx.fillText(label, tx, ty);
    }
  }

  if (full) {
    for (const n of NPCS) {
      const x = (n.x / WORLD) * w;
      const y = (n.z / WORLD) * h;
      ctx.fillStyle = '#ff8ad0';
      ctx.beginPath();
      ctx.moveTo(x, y - 9);
      ctx.lineTo(x + 7, y + 6);
      ctx.lineTo(x - 7, y + 6);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(8,16,22,.82)';
    ctx.fillRect(18, h - 118, 210, 98);
    ctx.strokeStyle = 'rgba(240, 210, 122, 0.7)';
    ctx.strokeRect(18, h - 118, 210, 98);
    ctx.fillStyle = '#f4efe4';
    ctx.font = '18px Trebuchet MS, sans-serif';
    ctx.fillText('●  Waystone', 32, h - 88);
    ctx.fillStyle = '#ff8ad0';
    ctx.fillText('▲  Quest giver', 32, h - 62);
    ctx.fillStyle = '#ffe066';
    ctx.fillText('—  GPS route', 32, h - 36);
  }

  const px = (state.x / WORLD) * w;
  const pz = (state.z / WORLD) * h;
  ctx.fillStyle = '#ff5a3c';
  ctx.beginPath();
  ctx.arc(px, pz, full ? 7 : 4.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#fff4e0';
  ctx.lineWidth = 2;
  ctx.stroke();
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
