// Turbo Solar Rover: arcade drive with boost upgrade.

import * as THREE from 'three';
import { heightAt, isBlocked } from '../world/terrain.js';

export function createRover() {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.55, 1.4), new THREE.MeshStandardMaterial({ color: 0xf0b428, metalness: 0.25, roughness: 0.45 }));
  body.position.y = 0.55;
  body.castShadow = true;
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.5, 1.2), new THREE.MeshStandardMaterial({ color: 0x2a8fb0 }));
  cabin.position.set(-0.1, 1.05, 0);
  const panel = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.08, 1.25), new THREE.MeshStandardMaterial({ color: 0x3ad0e8, emissive: 0x146878, emissiveIntensity: 0.4 }));
  panel.position.set(0.05, 1.38, 0);
  g.add(body, cabin, panel);
  for (const [x, z] of [[-0.8, 0.72], [0.8, 0.72], [-0.8, -0.72], [0.8, -0.72]]) {
    const w = new THREE.Mesh(new THREE.SphereGeometry(0.32, 8, 6), new THREE.MeshStandardMaterial({ color: 0x1a1a1c }));
    w.position.set(x, 0.32, z);
    w.castShadow = true;
    g.add(w);
  }
  return { group: g, x: 180, z: 486, y: 0, yaw: 3.1, speed: 0, boost: 1 };
}

export function updateRover(rover, input, dt, driving) {
  if (!driving) {
    rover.group.position.set(rover.x, rover.y, rover.z);
    rover.group.rotation.y = rover.yaw;
    return;
  }
  const turbo = input.held('sprint') ? 1.45 * rover.boost : 1;
  if (input.held('forward')) rover.speed += 20 * turbo * dt;
  else if (input.held('back')) rover.speed -= 14 * dt;
  else rover.speed *= 1 - 1.7 * dt;
  rover.speed = Math.max(-8, Math.min(24 * turbo, rover.speed));
  const steer = (input.held('left') ? 1 : 0) - (input.held('right') ? 1 : 0);
  rover.yaw += steer * dt * (1.5 + Math.abs(rover.speed) * 0.04);
  const nx = rover.x + Math.sin(rover.yaw) * rover.speed * dt;
  const nz = rover.z + Math.cos(rover.yaw) * rover.speed * dt;
  if (!isBlocked(nx, rover.z)) rover.x = nx;
  if (!isBlocked(rover.x, nz)) rover.z = nz;
  rover.y = heightAt(rover.x, rover.z) + 0.04;
  rover.group.position.set(rover.x, rover.y, rover.z);
  rover.group.rotation.y = rover.yaw;
}
