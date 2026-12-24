// Birds, fireflies, dust and forge sparks as cheap point clouds.

import * as THREE from 'three';
import { WORLD } from '../world/terrain.js';

function cloud(count, color, size) {
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(count * 3);
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.PointsMaterial({ color, size, transparent: true, opacity: 0.85, depthWrite: false });
  const pts = new THREE.Points(geo, mat);
  pts.frustumCulled = false;
  return pts;
}

export function createParticles() {
  return {
    birds: cloud(40, 0x2a2a28, 0.7),
    flies: cloud(80, 0xd8ff7a, 0.45),
    dust: cloud(60, 0xe8d8b0, 0.35),
    sparks: cloud(36, 0xff9a3a, 0.4),
  };
}

export function updateParticles(pack, t, night, hero) {
  const set = (pts, fn) => {
    const arr = pts.geometry.attributes.position.array;
    for (let i = 0; i < arr.length / 3; i += 1) fn(arr, i);
    pts.geometry.attributes.position.needsUpdate = true;
  };
  set(pack.birds, (a, i) => {
    a[i * 3] = (hero.x + Math.sin(t * 0.3 + i) * 40 + i * 3) % WORLD;
    a[i * 3 + 1] = 22 + Math.sin(t + i) * 3;
    a[i * 3 + 2] = (hero.z + Math.cos(t * 0.25 + i * 0.7) * 36) % WORLD;
  });
  pack.flies.material.opacity = night * 0.9;
  set(pack.flies, (a, i) => {
    a[i * 3] = hero.x + Math.sin(t * 1.4 + i) * 14;
    a[i * 3 + 1] = hero.y + 1.2 + Math.sin(t * 2 + i) * 1.4;
    a[i * 3 + 2] = hero.z + Math.cos(t * 1.1 + i) * 14;
  });
  set(pack.dust, (a, i) => {
    a[i * 3] = hero.x + Math.sin(i * 1.7) * 10;
    a[i * 3 + 1] = hero.y + 0.4 + ((t * 0.4 + i) % 2);
    a[i * 3 + 2] = hero.z + Math.cos(i * 1.3) * 10;
  });
  set(pack.sparks, (a, i) => {
    a[i * 3] = 430 + Math.sin(t * 3 + i) * 3;
    a[i * 3 + 1] = 8 + ((t * 2 + i * 0.2) % 6);
    a[i * 3 + 2] = 172 + Math.cos(t * 2 + i) * 3;
  });
}
