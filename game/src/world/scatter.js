// Instanced trees, rocks, flowers and grass placed from the biome field.

import * as THREE from 'three';
import { WORLD, SEA, biomeAt, heightAt } from './terrain.js';
import { hash2 } from './noise.js';

function scatterPoints(kind, count, seed) {
  const pts = [];
  for (let i = 0; i < count * 3 && pts.length < count; i += 1) {
    const x = 18 + hash2(i, 3, seed) * (WORLD - 36);
    const z = 18 + hash2(i, 9, seed + 2) * (WORLD - 36);
    const h = heightAt(x, z);
    if (h < SEA + 0.7) continue;
    const b = biomeAt(x, z);
    if (b === 'road' || b === 'water') continue;
    if (Math.hypot(x - 168, z - 468) < 40 || Math.hypot(x - 528, z - 438) < 32) continue;
    if (Math.hypot(x - 188, z - 250) < 16 || Math.hypot(x - 172, z - 424) < 14) continue;
    if (kind === 'tree' && (b === 'forest' || b === 'meadow' || b === 'canopy')) pts.push({ x, z, y: h, s: 0.75 + hash2(i, 4, seed) * 0.7 });
    if (kind === 'rock' && (b === 'highland' || b === 'volcano' || b === 'snow' || b === 'beach')) pts.push({ x, z, y: h, s: 0.6 + hash2(i, 5, seed) * 0.8 });
    if (kind === 'flower' && (b === 'meadow' || b === 'forest')) pts.push({ x, z, y: h, s: 0.7 + hash2(i, 6, seed) * 0.5 });
    if (kind === 'grass' && (b === 'meadow' || b === 'forest' || b === 'highland')) pts.push({ x, z, y: h, s: 0.6 + hash2(i, 7, seed) * 0.6 });
  }
  return pts;
}

function instanced(geo, mat, pts, yOff) {
  const mesh = new THREE.InstancedMesh(geo, mat, pts.length);
  const dummy = new THREE.Object3D();
  pts.forEach((p, i) => {
    dummy.position.set(p.x, p.y + yOff * p.s, p.z);
    dummy.scale.setScalar(p.s);
    dummy.rotation.y = p.x * 0.1;
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
  });
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.frustumCulled = true;
  return mesh;
}

export function buildScatter() {
  const group = new THREE.Group();
  const trunk = new THREE.CylinderGeometry(0.22, 0.32, 2.2, 6);
  const crown = new THREE.ConeGeometry(1.7, 3.4, 7);
  const rock = new THREE.DodecahedronGeometry(0.7, 0);
  const bloom = new THREE.SphereGeometry(0.22, 6, 5);
  const blade = new THREE.ConeGeometry(0.18, 0.9, 4);
  group.add(instanced(trunk, new THREE.MeshStandardMaterial({ color: 0x6a4324, roughness: 0.9 }), scatterPoints('tree', 520, 11), 1.1));
  group.add(instanced(crown, new THREE.MeshStandardMaterial({ color: 0x2a8a3c, roughness: 0.8 }), scatterPoints('tree', 520, 11), 3.2));
  group.add(instanced(rock, new THREE.MeshStandardMaterial({ color: 0x6a625c, roughness: 0.95 }), scatterPoints('rock', 220, 29), 0.35));
  group.add(instanced(bloom, new THREE.MeshStandardMaterial({ color: 0xff6b8a, roughness: 0.55 }), scatterPoints('flower', 280, 47), 0.28));
  group.add(instanced(blade, new THREE.MeshStandardMaterial({ color: 0x4ea24a, roughness: 0.85 }), scatterPoints('grass', 700, 61), 0.4));
  return group;
}
