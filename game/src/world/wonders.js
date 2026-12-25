// Optional landmarks: canopy lanterns and the Snowcrown cairn, lit when their quests advance.

import * as THREE from 'three';
import { heightAt } from './terrain.js';

export const LANTERNS = [
  { x: 478, z: 236 },
  { x: 506, z: 258 },
  { x: 488, z: 272 },
];

export const CAIRN = { x: 292, z: 86 };

function glowMat(color) {
  return new THREE.MeshStandardMaterial({
    color, emissive: color, emissiveIntensity: 0.15, roughness: 0.4,
  });
}

export function buildWonders() {
  const root = new THREE.Group();
  const lanterns = LANTERNS.map((spot) => {
    const g = new THREE.Group();
    const post = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.1, 2.4, 6),
      new THREE.MeshStandardMaterial({ color: 0x5a3a22, roughness: 0.8 }),
    );
    post.position.y = 1.2;
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), glowMat(0xffc878));
    bulb.position.y = 2.5;
    const light = new THREE.PointLight(0xffc878, 0.2, 12, 2);
    light.position.y = 2.5;
    g.add(post, bulb, light);
    g.position.set(spot.x, heightAt(spot.x, spot.z), spot.z);
    g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
    root.add(g);
    return { ...spot, group: g, bulb, light, lit: false };
  });
  const cairn = new THREE.Group();
  for (let i = 0; i < 4; i += 1) {
    const stone = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.55 - i * 0.08, 0),
      new THREE.MeshStandardMaterial({ color: 0xb8c4cc, roughness: 0.86 }),
    );
    stone.position.y = 0.35 + i * 0.42;
    stone.rotation.set(0.2 * i, 0.4 * i, 0.1);
    cairn.add(stone);
  }
  cairn.position.set(CAIRN.x, heightAt(CAIRN.x, CAIRN.z), CAIRN.z);
  cairn.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  root.add(cairn);
  return { root, lanterns, cairn, cairnLit: false };
}

export function updateWonders(pack, night) {
  for (const lamp of pack.lanterns) {
    const on = lamp.lit ? 1 : 0.15;
    lamp.bulb.material.emissiveIntensity = 0.2 + on * (0.7 + night * 1.1);
    lamp.light.intensity = lamp.lit ? 1.4 + night * 1.6 : 0.15;
  }
}
