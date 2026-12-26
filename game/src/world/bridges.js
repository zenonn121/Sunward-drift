// Stone and light bridges that stitch the five regions into one flyable world.

import * as THREE from 'three';
import { heightAt } from './terrain.js';

function span(ax, az, bx, bz, color, yOff = 1.2, glow = false) {
  const dx = bx - ax;
  const dz = bz - az;
  const len = Math.hypot(dx, dz);
  const group = new THREE.Group();
  const deck = new THREE.Mesh(
    new THREE.BoxGeometry(3.6, 0.38, len),
    new THREE.MeshStandardMaterial({
      color, roughness: 0.5, metalness: glow ? 0.35 : 0.12,
      emissive: glow ? color : 0x000000, emissiveIntensity: glow ? 0.55 : 0,
    }),
  );
  const railL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.7, len), new THREE.MeshStandardMaterial({ color: 0xf0e0b0, roughness: 0.55 }));
  const railR = railL.clone();
  railL.position.set(-1.7, 0.5, 0);
  railR.position.set(1.7, 0.5, 0);
  group.add(deck, railL, railR);
  const mx = (ax + bx) / 2;
  const mz = (az + bz) / 2;
  group.position.set(mx, Math.max(heightAt(ax, az), heightAt(bx, bz)) + yOff, mz);
  group.rotation.y = Math.atan2(dx, dz);
  group.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return group;
}

export function buildBridges() {
  const root = new THREE.Group();
  root.add(span(168, 430, 198, 230, 0xb8a888, 1.4));
  root.add(span(198, 198, 292, 110, 0xd8e0ea, 2.2));
  root.add(span(198, 198, 118, 300, 0xd8b46a, 1.6));
  root.add(span(430, 200, 492, 248, 0x8a6aaa, 1.8));
  root.add(span(492, 248, 530, 300, 0x4ad0ff, 3.4, true));
  root.add(span(372, 492, 400, 530, 0xe8d7a2, 1.5));
  root.add(span(400, 530, 528, 438, 0xc4a46a, 1.7));
  root.add(span(168, 468, 118, 300, 0xc4a46a, 1.5));
  return root;
}
