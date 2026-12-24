// Instanced broadleaf trees, pines, palms, rocks, flowers and grass from the biome field.

import * as THREE from 'three';
import { WORLD, SEA, biomeAt, heightAt, LANDMARKS } from './terrain.js';
import { hash2 } from './noise.js';

function nearLandmark(x, z, pad = 8) {
  return LANDMARKS.some((lm) => Math.hypot(x - lm.x, z - lm.z) < lm.r * 0.72 + pad);
}

function scatterPoints(kind, count, seed) {
  const pts = [];
  for (let i = 0; i < count * 4 && pts.length < count; i += 1) {
    const x = 16 + hash2(i, 3, seed) * (WORLD - 32);
    const z = 16 + hash2(i, 9, seed + 2) * (WORLD - 32);
    const h = heightAt(x, z);
    if (h < SEA + 0.55) continue;
    const b = biomeAt(x, z);
    if (b === 'road' || b === 'water') continue;
    if (nearLandmark(x, z, kind === 'grass' || kind === 'flower' ? 4 : 10)) continue;
    if (Math.hypot(x - 180, z - 500) < 16) continue;
    const s = 0.72 + hash2(i, 4, seed) * 0.7;
    if (kind === 'broad' && (b === 'forest' || b === 'meadow' || b === 'marsh')) pts.push({ x, z, y: h, s });
    if (kind === 'pine' && (b === 'highland' || b === 'snow' || b === 'forest')) pts.push({ x, z, y: h, s: s * 0.95 });
    if (kind === 'palm' && b === 'beach') pts.push({ x, z, y: h, s: 0.85 + hash2(i, 5, seed) * 0.4 });
    if (kind === 'rock' && (b === 'highland' || b === 'volcano' || b === 'snow' || b === 'beach' || b === 'meadow')) {
      pts.push({ x, z, y: h, s: 0.55 + hash2(i, 5, seed) * 0.9 });
    }
    if (kind === 'flower' && (b === 'meadow' || b === 'forest')) pts.push({ x, z, y: h, s: 0.7 + hash2(i, 6, seed) * 0.5 });
    if (kind === 'grass' && (b === 'meadow' || b === 'forest' || b === 'highland')) pts.push({ x, z, y: h, s: 0.7 + hash2(i, 7, seed) * 0.7 });
    if (kind === 'bush' && (b === 'meadow' || b === 'forest' || b === 'marsh')) pts.push({ x, z, y: h, s: 0.7 + hash2(i, 8, seed) * 0.5 });
  }
  return pts;
}

function instanced(geo, mat, pts, yOff, tilt = 0) {
  const mesh = new THREE.InstancedMesh(geo, mat, Math.max(1, pts.length));
  const dummy = new THREE.Object3D();
  pts.forEach((p, i) => {
    dummy.position.set(p.x, p.y + yOff * p.s, p.z);
    dummy.scale.setScalar(p.s);
    dummy.rotation.set(tilt, p.x * 0.17 + p.z * 0.05, 0);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
  });
  mesh.count = pts.length;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.frustumCulled = true;
  mesh.instanceMatrix.needsUpdate = true;
  return mesh;
}

export function buildScatter() {
  const group = new THREE.Group();
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x6b4326, roughness: 0.92 });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x2f9a45, roughness: 0.78 });
  const leafDark = new THREE.MeshStandardMaterial({ color: 0x1f7a38, roughness: 0.8 });
  const pineMat = new THREE.MeshStandardMaterial({ color: 0x1d6a3c, roughness: 0.82 });
  const palmMat = new THREE.MeshStandardMaterial({ color: 0x3aaa4a, roughness: 0.7 });
  const broad = scatterPoints('broad', 640, 11);
  const pine = scatterPoints('pine', 280, 19);
  const palm = scatterPoints('palm', 90, 23);
  group.add(instanced(new THREE.CylinderGeometry(0.22, 0.34, 2.4, 6), trunkMat, broad, 1.2));
  group.add(instanced(new THREE.IcosahedronGeometry(1.85, 0), leafMat, broad, 3.15));
  group.add(instanced(new THREE.IcosahedronGeometry(1.25, 0), leafDark, broad, 4.15));
  group.add(instanced(new THREE.CylinderGeometry(0.18, 0.28, 2.6, 6), trunkMat, pine, 1.3));
  group.add(instanced(new THREE.ConeGeometry(1.55, 3.2, 7), pineMat, pine, 3.3));
  group.add(instanced(new THREE.ConeGeometry(1.15, 2.4, 7), pineMat, pine, 4.7));
  group.add(instanced(new THREE.CylinderGeometry(0.16, 0.22, 4.2, 6), trunkMat, palm, 2.1, 0.12));
  group.add(instanced(new THREE.SphereGeometry(1.7, 7, 5), palmMat, palm, 4.3));
  const rocks = instanced(new THREE.DodecahedronGeometry(0.72, 0), new THREE.MeshStandardMaterial({ color: 0x7a726a, roughness: 0.95 }), scatterPoints('rock', 260, 29), 0.32);
  const bushes = instanced(new THREE.IcosahedronGeometry(0.7, 0), new THREE.MeshStandardMaterial({ color: 0x3d8f3a, roughness: 0.85 }), scatterPoints('bush', 320, 37), 0.45);
  rocks.castShadow = false;
  bushes.castShadow = false;
  group.add(rocks, bushes);
  const blooms = scatterPoints('flower', 340, 47);
  const flowerColors = [0xff5d86, 0xffc43a, 0xff8a3a, 0xe85ad0];
  flowerColors.forEach((col, i) => {
    const slice = blooms.filter((_, n) => n % flowerColors.length === i);
    const flowers = instanced(new THREE.SphereGeometry(0.2, 6, 5), new THREE.MeshStandardMaterial({ color: col, roughness: 0.5 }), slice, 0.32);
    flowers.castShadow = false;
    group.add(flowers);
  });
  const grassPts = scatterPoints('grass', 520, 61);
  const grass = instanced(
    new THREE.ConeGeometry(0.16, 1.05, 4),
    new THREE.MeshStandardMaterial({ color: 0x4eae48, roughness: 0.86 }),
    grassPts,
    0.48,
  );
  grass.castShadow = false;
  group.add(grass);
  group.userData.grass = { mesh: grass, pts: grassPts };
  return group;
}

export function hideScatterNear(group, x, z, radius) {
  const grass = group.userData.grass;
  group.traverse((obj) => {
    if (!obj.isInstancedMesh) return;
    const dummy = new THREE.Object3D();
    const mat = new THREE.Matrix4();
    for (let i = 0; i < obj.count; i += 1) {
      obj.getMatrixAt(i, mat);
      dummy.matrix.copy(mat);
      dummy.matrix.decompose(dummy.position, dummy.quaternion, dummy.scale);
      if (Math.hypot(dummy.position.x - x, dummy.position.z - z) < radius) {
        dummy.scale.setScalar(0.001);
        dummy.updateMatrix();
        obj.setMatrixAt(i, dummy.matrix);
      }
    }
    obj.instanceMatrix.needsUpdate = true;
  });
  if (grass) grass.mesh.instanceMatrix.needsUpdate = true;
}

export function updateScatter(group, time) {
  const grass = group.userData.grass;
  if (!grass) return;
  const dummy = new THREE.Object3D();
  const stride = 2;
  grass.pts.forEach((p, i) => {
    if (i % stride && Math.hypot(p.x - (group.userData.hx || 0), p.z - (group.userData.hz || 0)) > 40) return;
    dummy.position.set(p.x, p.y + 0.48 * p.s, p.z);
    dummy.scale.setScalar(p.s);
    dummy.rotation.set(Math.sin(time * 1.6 + p.x * 0.2) * 0.18, p.x * 0.17 + p.z * 0.05, Math.cos(time * 1.3 + p.z * 0.15) * 0.12);
    dummy.updateMatrix();
    grass.mesh.setMatrixAt(i, dummy.matrix);
  });
  grass.mesh.instanceMatrix.needsUpdate = true;
}
