// Shared procedural canvas textures for streets, timber, roofs, neon windows and palace tile.

import * as THREE from 'three';

function canvas(size, draw) {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  draw(c.getContext('2d'), size);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

export function cobbleTexture() {
  return canvas(256, (ctx, s) => {
    ctx.fillStyle = '#8a6a42';
    ctx.fillRect(0, 0, s, s);
    for (let y = 0; y < 8; y += 1) {
      for (let x = 0; x < 8; x += 1) {
        const ox = (y % 2) * 16;
        ctx.fillStyle = `rgb(${168 + ((x * 13 + y * 7) % 28)}, ${132 + ((x * 5 + y) % 22)}, ${82 + ((x + y * 3) % 18)})`;
        ctx.beginPath();
        ctx.roundRect(x * 32 + ox + 2, y * 32 + 2, 28, 28, 6);
        ctx.fill();
      }
    }
  });
}

export function timberTexture(wall = '#f0d2a0') {
  return canvas(256, (ctx, s) => {
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = '#5a3420';
    for (let i = 0; i < 4; i += 1) ctx.fillRect(i * 64, 0, 10, s);
    ctx.fillRect(0, 118, s, 12);
    ctx.fillStyle = '#ffe2a0';
    ctx.fillRect(78, 36, 36, 42);
    ctx.fillRect(150, 36, 36, 42);
    ctx.fillStyle = '#6a3a22';
    ctx.fillRect(108, 168, 40, 72);
  });
}

export function shingleTexture(color = '#b43a32') {
  return canvas(256, (ctx, s) => {
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, s, s);
    ctx.strokeStyle = 'rgba(40,16,12,0.35)';
    ctx.lineWidth = 2;
    for (let y = 0; y < s; y += 16) {
      for (let x = 0; x < s; x += 22) {
        const ox = ((y / 16) % 2) * 11;
        ctx.strokeRect(x + ox, y, 20, 14);
      }
    }
  });
}

export function windowGridTexture(glow = '#3ad0ff') {
  const map = canvas(256, (ctx, s) => {
    ctx.fillStyle = '#1a2434';
    ctx.fillRect(0, 0, s, s);
    const colors = [glow, '#ff4ad0', '#ffc44a', '#7ad8ff', '#4dffb0'];
    for (let y = 8; y < s - 8; y += 18) {
      for (let x = 8; x < s - 8; x += 16) {
        ctx.fillStyle = ((x + y) / 2) % 3 === 0 ? '#243044' : colors[(x + y) % colors.length];
        ctx.fillRect(x, y, 10, 12);
      }
    }
  });
  return map;
}

export function palaceTileTexture() {
  return canvas(256, (ctx, s) => {
    ctx.fillStyle = '#6a5a48';
    ctx.fillRect(0, 0, s, s);
    for (let y = 0; y < 8; y += 1) {
      for (let x = 0; x < 8; x += 1) {
        const ox = (y % 2) * 16;
        const shade = 92 + ((x * 11 + y * 7) % 28);
        ctx.fillStyle = `rgb(${shade + 18}, ${shade + 6}, ${shade - 8})`;
        ctx.fillRect(x * 32 + ox + 2, y * 32 + 2, 28, 28);
        ctx.strokeStyle = 'rgba(28, 20, 14, 0.45)';
        ctx.strokeRect(x * 32 + ox + 2, y * 32 + 2, 28, 28);
      }
    }
  });
}

export function towerStoneTexture() {
  return canvas(256, (ctx, s) => {
    ctx.fillStyle = '#b7aa96';
    ctx.fillRect(0, 0, s, s);
    for (let y = 0; y < 10; y += 1) {
      for (let x = 0; x < 6; x += 1) {
        const ox = (y % 2) * 20;
        const shade = 150 + ((x * 9 + y * 5) % 36);
        ctx.fillStyle = `rgb(${shade + 16}, ${shade + 6}, ${shade - 10})`;
        ctx.fillRect(x * 42 + ox + 2, y * 26 + 2, 38, 22);
        ctx.strokeStyle = 'rgba(70, 58, 44, 0.4)';
        ctx.strokeRect(x * 42 + ox + 2, y * 26 + 2, 38, 22);
      }
    }
  });
}

export function dungeonWallTexture() {
  return canvas(256, (ctx, s) => {
    ctx.fillStyle = '#4a3c30';
    ctx.fillRect(0, 0, s, s);
    for (let y = 0; y < 8; y += 1) {
      for (let x = 0; x < 5; x += 1) {
        const ox = (y % 2) * 24;
        const shade = 68 + ((x * 13 + y * 9) % 26);
        ctx.fillStyle = `rgb(${shade + 22}, ${shade + 10}, ${shade})`;
        ctx.fillRect(x * 52 + ox + 3, y * 32 + 3, 46, 26);
      }
    }
    ctx.fillStyle = 'rgba(255, 170, 70, 0.08)';
    ctx.fillRect(0, 0, s, s);
  });
}

export function sunGlowTexture() {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
  g.addColorStop(0, 'rgba(255, 236, 180, 0.95)');
  g.addColorStop(0.35, 'rgba(255, 196, 96, 0.35)');
  g.addColorStop(1, 'rgba(255, 180, 80, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}
