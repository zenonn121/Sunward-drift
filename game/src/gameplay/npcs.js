// Quest-giver NPCs built from primitives, with short dialogue trees.

import * as THREE from 'three';
import { heightAt } from '../world/terrain.js';

export const NPCS = [
  { id: 'sera', name: 'Elder Sera', x: 168, z: 462, color: 0xc45a78, lines: ['The dawn spark is yours, Mina.', 'Carry it ridge, ruins, peak, lighthouse, then the forge.', 'The isles answer when the relay is whole.'] },
  { id: 'toma', name: 'Toma Reed', x: 470, z: 270, color: 0x3a7a58, lines: ['Walk with me to the harbor?', 'The road is safer with two lanterns.'] },
  { id: 'nia', name: 'Nia Vale', x: 524, z: 430, color: 0x6a58c8, nightOnly: true, lines: ['The fireflies only gather after dusk.', 'Stand with me until the lamp steadies.'] },
  { id: 'bram', name: 'Bram Holt', x: 200, z: 206, color: 0xb07a32, lines: ['If the rover is tuned, try the ridge trial.', 'Beat fifty-five seconds and the boost is yours.'] },
  { id: 'ira', name: 'Ira Moss', x: 376, z: 486, color: 0x4a8a9a, lines: ['The pillars wake in tide order: low, mid, high.', 'Miss the order and the hall stays drowned.'] },
];

function figure(color) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.38, 1.05, 8), new THREE.MeshStandardMaterial({ color }));
  body.position.y = 0.8;
  body.castShadow = true;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 6), new THREE.MeshStandardMaterial({ color: 0xf0c49a }));
  head.position.y = 1.5;
  g.add(body, head);
  return g;
}

export function spawnNpcs(scene) {
  return NPCS.map((n) => {
    const mesh = figure(n.color);
    mesh.position.set(n.x, heightAt(n.x, n.z), n.z);
    scene.add(mesh);
    return { ...n, mesh, line: 0 };
  });
}

export function nearestNpc(npcs, x, z, night) {
  let best = null;
  let bestD = 4.2;
  for (const n of npcs) {
    if (n.nightOnly && night < 0.5) continue;
    const d = Math.hypot(n.x - x, n.z - z);
    if (d < bestD) { bestD = d; best = n; }
  }
  return best;
}
