// Birds, fireflies, dust, forge sparks and rain as pooled point clouds.

import * as THREE from 'three';
import { WORLD } from '../world/terrain.js';

function discMap() {
  const c = document.createElement('canvas');
  c.width = 32; c.height = 32;
  const g = c.getContext('2d');
  const grd = g.createRadialGradient(16, 16, 2, 16, 16, 15);
  grd.addColorStop(0, 'rgba(255,255,255,1)');
  grd.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grd;
  g.fillRect(0, 0, 32, 32);
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

const DISC = discMap();

function cloud(count, color, size, additive = false) {
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(count * 3);
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.PointsMaterial({
    color, size, map: DISC, transparent: true, opacity: 0.9, depthWrite: false,
    blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
  });
  const pts = new THREE.Points(geo, mat);
  pts.frustumCulled = false;
  return pts;
}

export function createParticles() {
  return {
    birds: cloud(28, 0x243028, 0.38),
    flies: cloud(110, 0xf2ff9a, 0.72, true),
    dust: cloud(48, 0xe8d8b0, 0.22),
    sparks: cloud(42, 0xff9a3a, 0.48, true),
    rain: cloud(220, 0xc8d8ea, 0.18),
  };
}

export function updateParticles(pack, t, night, hero, weather) {
  const set = (pts, fn) => {
    const arr = pts.geometry.attributes.position.array;
    for (let i = 0; i < arr.length / 3; i += 1) fn(arr, i);
    pts.geometry.attributes.position.needsUpdate = true;
  };
  set(pack.birds, (a, i) => {
    a[i * 3] = hero.x + Math.sin(t * 0.3 + i) * 38 + (i % 7) * 4;
    a[i * 3 + 1] = hero.y + 16 + Math.sin(t + i) * 3;
    a[i * 3 + 2] = hero.z + Math.cos(t * 0.25 + i * 0.7) * 34;
  });
  pack.birds.visible = night < 0.55;
  pack.dust.visible = false;
  pack.flies.visible = false;
  pack.birds.visible = false;
  pack.sparks.visible = false;
  pack.flies.visible = false;
  pack.flies.material.opacity = 0;
  set(pack.flies, (a, i) => {
    a[i * 3] = hero.x + Math.sin(t * 1.4 + i) * 12;
    a[i * 3 + 1] = hero.y + 1.1 + Math.sin(t * 2.1 + i) * 1.5;
    a[i * 3 + 2] = hero.z + Math.cos(t * 1.1 + i) * 12;
  });
  set(pack.dust, (a, i) => {
    a[i * 3] = hero.x + Math.sin(i * 1.7) * 8;
    a[i * 3 + 1] = hero.y + 0.3 + ((t * 0.35 + i * 0.1) % 1.6);
    a[i * 3 + 2] = hero.z + Math.cos(i * 1.3) * 8;
  });
  set(pack.sparks, (a, i) => {
    a[i * 3] = 430 + Math.sin(t * 3 + i) * 3.2;
    a[i * 3 + 1] = heightSafe(t, i);
    a[i * 3 + 2] = 172 + Math.cos(t * 2.2 + i) * 3.2;
  });
  const raining = weather === 'rain' || weather === 'storm';
  pack.rain.visible = raining;
  pack.rain.material.opacity = weather === 'storm' ? 0.7 : 0.45;
  if (raining) {
    set(pack.rain, (a, i) => {
      a[i * 3] = hero.x + ((i * 17) % 40) - 20;
      a[i * 3 + 1] = hero.y + 14 - ((t * (weather === 'storm' ? 18 : 12) + i) % 16);
      a[i * 3 + 2] = hero.z + ((i * 13) % 40) - 20;
    });
  }
}

function heightSafe(t, i) {
  return 14 + ((t * 2.2 + i * 0.25) % 7);
}

export { WORLD };
