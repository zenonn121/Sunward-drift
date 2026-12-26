// Instanced broadleaf trees, pines, palms, rocks, flowers, ferns and grass from the biome field.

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
    if (nearLandmark(x, z, kind === 'grass' || kind === 'flower' || kind === 'fern' ? 4 : 10)) continue;
    if (Math.hypot(x - 180, z - 500) < 16) continue;
    const s = 0.72 + hash2(i, 4, seed) * 0.7;
    if (kind === 'broad' && (b === 'forest' || b === 'meadow' || b === 'marsh' || b === 'crystal' || b === 'highland')) pts.push({ x, z, y: h, s });
    if (kind === 'pine' && (b === 'highland' || b === 'snow' || b === 'forest' || b === 'crystal')) pts.push({ x, z, y: h, s: s * 0.95 });
    if (kind === 'palm' && (b === 'beach' || b === 'desert')) pts.push({ x, z, y: h, s: 0.85 + hash2(i, 5, seed) * 0.4 });
    if (kind === 'rock' && (b === 'highland' || b === 'volcano' || b === 'snow' || b === 'beach' || b === 'meadow' || b === 'desert')) {
      pts.push({ x, z, y: h, s: 0.55 + hash2(i, 5, seed) * 0.9 });
    }
    if (kind === 'flower' && (b === 'meadow' || b === 'forest' || b === 'crystal' || b === 'palace')) pts.push({ x, z, y: h, s: 0.7 + hash2(i, 6, seed) * 0.5 });
    if (kind === 'grass' && (b === 'meadow' || b === 'forest' || b === 'highland' || b === 'crystal')) pts.push({ x, z, y: h, s: 0.7 + hash2(i, 7, seed) * 0.7 });
    if (kind === 'bush' && (b === 'meadow' || b === 'forest' || b === 'marsh' || b === 'crystal')) pts.push({ x, z, y: h, s: 0.7 + hash2(i, 8, seed) * 0.5 });
    if (kind === 'fern' && (b === 'forest' || b === 'marsh' || b === 'crystal')) pts.push({ x, z, y: h, s: 0.65 + hash2(i, 11, seed) * 0.45 });
    if (kind === 'crystal' && b === 'crystal') pts.push({ x, z, y: h, s: 0.8 + hash2(i, 12, seed) * 0.9 });
    if (kind === 'cactus' && b === 'desert') pts.push({ x, z, y: h, s: 0.85 + hash2(i, 13, seed) * 0.5 });
  }
  return pts;
}

function tint(mesh, pts, base, spread) {
  const color = new THREE.Color();
  pts.forEach((p, i) => {
    const n = hash2(p.x | 0, p.z | 0, 91);
    color.setRGB(
      Math.min(1, base[0] + (n - 0.5) * spread),
      Math.min(1, base[1] + (n - 0.5) * spread * 0.8),
      Math.min(1, base[2] + (n - 0.5) * spread * 0.5),
    );
    mesh.setColorAt(i, color);
  });
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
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
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.92 });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.74 });
  const leafDark = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.78 });
  const pineMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8 });
  const palmMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.68 });
  const broad = scatterPoints('broad', 980, 11);
  const pine = scatterPoints('pine', 420, 19);
  const palm = scatterPoints('palm', 140, 23);
  const trunks = instanced(new THREE.CylinderGeometry(0.22, 0.36, 2.5, 7), trunkMat, broad, 1.25);
  const crowns = instanced(new THREE.SphereGeometry(1.9, 8, 6), leafMat, broad, 3.2);
  const caps = instanced(new THREE.SphereGeometry(1.28, 7, 5), leafDark, broad, 4.25);
  tint(trunks, broad, [0.42, 0.26, 0.14], 0.08);
  tint(crowns, broad, [0.22, 0.62, 0.28], 0.16);
  tint(caps, broad, [0.14, 0.48, 0.22], 0.12);
  group.add(trunks, crowns, caps);
  const pineTrunks = instanced(new THREE.CylinderGeometry(0.18, 0.28, 2.6, 6), trunkMat, pine, 1.3);
  const pineLow = instanced(new THREE.ConeGeometry(1.6, 3.3, 8), pineMat, pine, 3.35);
  const pineHigh = instanced(new THREE.ConeGeometry(1.18, 2.5, 8), pineMat, pine, 4.75);
  tint(pineTrunks, pine, [0.38, 0.24, 0.14], 0.06);
  tint(pineLow, pine, [0.12, 0.42, 0.24], 0.1);
  tint(pineHigh, pine, [0.16, 0.5, 0.28], 0.1);
  group.add(pineTrunks, pineLow, pineHigh);
  const palmTrunks = instanced(new THREE.CylinderGeometry(0.16, 0.22, 4.2, 6), trunkMat, palm, 2.1, 0.12);
  const palmCrown = instanced(new THREE.SphereGeometry(1.75, 8, 6), palmMat, palm, 4.35);
  tint(palmTrunks, palm, [0.5, 0.34, 0.18], 0.06);
  tint(palmCrown, palm, [0.28, 0.68, 0.3], 0.12);
  group.add(palmTrunks, palmCrown);
  const rocks = instanced(new THREE.DodecahedronGeometry(0.72, 0), new THREE.MeshStandardMaterial({ color: 0x7a726a, roughness: 0.95 }), scatterPoints('rock', 420, 29), 0.32);
  const bushes = instanced(new THREE.SphereGeometry(0.72, 7, 5), new THREE.MeshStandardMaterial({ color: 0x3d8f3a, roughness: 0.85 }), scatterPoints('bush', 480, 37), 0.45);
  const ferns = instanced(new THREE.ConeGeometry(0.42, 0.9, 5), new THREE.MeshStandardMaterial({ color: 0x2f7a3c, roughness: 0.82 }), scatterPoints('fern', 360, 53), 0.4);
  rocks.castShadow = false;
  bushes.castShadow = false;
  ferns.castShadow = false;
  group.add(rocks, bushes, ferns);
  const blooms = scatterPoints('flower', 640, 47);
  const flowerColors = [0xff5d86, 0xffc43a, 0xff8a3a, 0xe85ad0, 0xf4f0e8];
  flowerColors.forEach((col, i) => {
    const slice = blooms.filter((_, n) => n % flowerColors.length === i);
    const flowers = instanced(new THREE.SphereGeometry(0.2, 6, 5), new THREE.MeshStandardMaterial({ color: col, roughness: 0.5 }), slice, 0.32);
    flowers.castShadow = false;
    group.add(flowers);
  });
  const crystals = scatterPoints('crystal', 220, 71);
  const crystalMesh = instanced(
    new THREE.OctahedronGeometry(1.15, 0),
    new THREE.MeshStandardMaterial({ color: 0xb48cff, emissive: 0x6a3ad0, emissiveIntensity: 0.45, roughness: 0.28, metalness: 0.2 }),
    crystals,
    1.1,
  );
  crystalMesh.castShadow = false;
  group.add(crystalMesh);
  const cactus = scatterPoints('cactus', 160, 79);
  const cactusMesh = instanced(new THREE.CylinderGeometry(0.28, 0.34, 2.8, 6), new THREE.MeshStandardMaterial({ color: 0x3d8a42, roughness: 0.8 }), cactus, 1.4);
  cactusMesh.castShadow = false;
  group.add(cactusMesh);
  const grassPts = scatterPoints('grass', 1200, 61);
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
