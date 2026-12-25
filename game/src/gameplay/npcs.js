// Quest-giver NPCs built from primitives, with short dialogue trees.

import * as THREE from 'three';
import { heightAt } from '../world/terrain.js';

export const NPCS = [
  { id: 'sera', name: 'Elder Sera', x: 168, z: 458, color: 0xc45a78, hat: 0xf0d8a0, lines: ['The dawn spark is yours, Mina.', 'Carry it ridge, ruins, peak, lighthouse, then the forge.', 'The isles answer when the relay is whole.', 'If the road feels long, the rover and the glider are yours to earn.'] },
  { id: 'toma', name: 'Toma Reed', x: 470, z: 270, color: 0x3a7a58, hat: 0x6a8a3a, lines: ['Walk with me to the harbor?', 'The road is safer with two lanterns.'] },
  { id: 'nia', name: 'Nia Vale', x: 522, z: 428, color: 0x6a58c8, hat: 0xd8c8ff, nightOnly: true, lines: ['The fireflies only gather after dusk.', 'Stand with me until the lamp steadies.'] },
  { id: 'bram', name: 'Bram Holt', x: 208, z: 196, color: 0xb07a32, hat: 0x3a2a1c, lines: ['If the rover is tuned, try the ridge trial.', 'Beat fifty-five seconds and the boost is yours.'] },
  { id: 'ira', name: 'Ira Moss', x: 376, z: 486, color: 0x4a8a9a, hat: 0x2a5a62, lines: ['The pillars wake in tide order: low, mid, high.', 'Miss the order and the hall stays drowned.'] },
  { id: 'lumen', name: 'Lumen Pell', x: 486, z: 246, color: 0xd4783a, hat: 0xf0d27a, lines: ['Three canopy lanterns went dark in the last blow.', 'Light them and the road home stays kind.'] },
  { id: 'pike', name: 'Pike Snow', x: 300, z: 92, color: 0x6a8aaa, hat: 0xe8f0f6, lines: ['Snowcrown forgets names unless a cairn remembers them.', 'Set the stones and the peak will answer.'] },
];

function figure(color, hat) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.4, 1.05, 8), new THREE.MeshStandardMaterial({ color }));
  body.position.y = 0.85;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 10), new THREE.MeshStandardMaterial({ color: 0xf0c49a, roughness: 0.5 }));
  head.position.y = 1.55;
  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), new THREE.MeshStandardMaterial({ color: 0x1a1814 }));
  eyeL.position.set(-0.08, 1.58, 0.24);
  const eyeR = eyeL.clone();
  eyeR.position.x = 0.08;
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.4, 0.05, 10), new THREE.MeshStandardMaterial({ color: hat }));
  brim.position.y = 1.82;
  brim.rotation.x = -0.28;
  const armL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.6, 0.16), new THREE.MeshStandardMaterial({ color }));
  armL.position.set(-0.42, 0.95, 0);
  const armR = armL.clone();
  armR.position.x = 0.42;
  g.add(body, head, eyeL, eyeR, brim, armL, armR);
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  return g;
}

export function spawnNpcs(scene) {
  return NPCS.map((n) => {
    const mesh = figure(n.color, n.hat);
    mesh.position.set(n.x, heightAt(n.x, n.z), n.z);
    scene.add(mesh);
    return { ...n, mesh, line: 0 };
  });
}

export function updateNpcMeshes(npcs, t) {
  for (const n of npcs) {
    n.mesh.position.set(n.x, heightAt(n.x, n.z), n.z);
    n.mesh.rotation.y = Math.sin(t * 0.4 + n.x) * 0.15;
    n.mesh.visible = !(n.nightOnly && n.hidden);
  }
}

export function nearestNpc(npcs, x, z, night) {
  let best = null;
  let bestD = 4.6;
  for (const n of npcs) {
    n.hidden = Boolean(n.nightOnly && night < 0.5);
    if (n.hidden) continue;
    const d = Math.hypot(n.x - x, n.z - z);
    if (d < bestD) { bestD = d; best = n; }
  }
  return best;
}
