// Shore foam cards placed where the heightfield meets the sea.

import * as THREE from 'three';
import { WORLD, SEA, heightAt } from './terrain.js';

export function buildShoreFoam() {
  const pts = [];
  for (let z = 12; z < WORLD - 12; z += 5.5) {
    for (let x = 12; x < WORLD - 12; x += 5.5) {
      const h = heightAt(x, z);
      if (h > SEA - 0.35 && h < SEA + 0.85) pts.push({ x, z, y: SEA + 0.08 });
    }
  }
  const geo = new THREE.CircleGeometry(2.4, 8);
  geo.rotateX(-Math.PI / 2);
  const mat = new THREE.MeshBasicMaterial({
    color: 0xe8f7ff, transparent: true, opacity: 0.38, depthWrite: false,
  });
  const mesh = new THREE.InstancedMesh(geo, mat, Math.max(1, pts.length));
  const dummy = new THREE.Object3D();
  pts.forEach((p, i) => {
    dummy.position.set(p.x, p.y, p.z);
    dummy.scale.setScalar(0.7 + ((i * 17) % 10) * 0.06);
    dummy.rotation.y = i * 0.4;
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
  });
  mesh.count = pts.length;
  mesh.frustumCulled = true;
  mesh.renderOrder = 1;
  return mesh;
}

export function updateShoreFoam(mesh, time) {
  mesh.material.opacity = 0.28 + Math.sin(time * 1.4) * 0.08;
}
