// Turbo Solar Rover: readable chassis, cylinder wheels, headlights and arcade drive.

import * as THREE from 'three';
import { heightAt, isBlocked } from '../world/terrain.js';

export function createRover() {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.5, 1.5), new THREE.MeshStandardMaterial({ color: 0xf0b428, metalness: 0.28, roughness: 0.42 }));
  body.position.y = 0.62;
  const nose = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.32, 1.35), new THREE.MeshStandardMaterial({ color: 0xe09a20 }));
  nose.position.set(1.35, 0.58, 0);
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.62, 1.22), new THREE.MeshStandardMaterial({ color: 0x2a8fb0, roughness: 0.35 }));
  cabin.position.set(-0.15, 1.12, 0);
  const glass = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.4, 1.05), new THREE.MeshStandardMaterial({ color: 0xb8ecff, transparent: true, opacity: 0.7 }));
  glass.position.set(0.5, 1.16, 0);
  const panel = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.08, 1.28), new THREE.MeshStandardMaterial({ color: 0x3ad0e8, emissive: 0x146878, emissiveIntensity: 0.55 }));
  panel.position.set(-0.05, 1.48, 0);
  const bumper = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.22, 1.55), new THREE.MeshStandardMaterial({ color: 0x2a2a28 }));
  bumper.position.set(1.72, 0.42, 0);
  g.add(body, nose, cabin, glass, panel, bumper);
  const wheels = [];
  for (const [x, z] of [[-0.85, 0.82], [0.9, 0.82], [-0.85, -0.82], [0.9, -0.82]]) {
    const w = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.28, 10), new THREE.MeshStandardMaterial({ color: 0x1a1a1c, roughness: 0.8 }));
    w.rotation.z = Math.PI / 2;
    w.position.set(x, 0.36, z);
    w.castShadow = true;
    g.add(w);
    wheels.push(w);
  }
  for (const z of [-0.42, 0.42]) {
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), new THREE.MeshStandardMaterial({ color: 0xfff2c0, emissive: 0xffe08a, emissiveIntensity: 0.4 }));
    lamp.position.set(1.55, 0.62, z);
    g.add(lamp);
  }
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  return { group: g, wheels, x: 178, z: 446, y: 0, yaw: 3.1, speed: 0, boost: 1 };
}

export function updateRover(rover, input, dt, driving) {
  if (!driving) {
    rover.speed *= 1 - 2.2 * dt;
    rover.group.position.set(rover.x, rover.y, rover.z);
    rover.group.rotation.y = rover.yaw;
    return;
  }
  const turbo = input.held('sprint') ? 1.45 * rover.boost : 1;
  if (input.held('forward')) rover.speed += 22 * turbo * dt;
  else if (input.held('back')) rover.speed -= 15 * dt;
  else rover.speed *= 1 - 1.8 * dt;
  rover.speed = Math.max(-8, Math.min(26 * turbo, rover.speed));
  const steer = (input.held('left') ? 1 : 0) - (input.held('right') ? 1 : 0);
  rover.yaw += steer * dt * (1.55 + Math.abs(rover.speed) * 0.045);
  const nx = rover.x + Math.sin(rover.yaw) * rover.speed * dt;
  const nz = rover.z + Math.cos(rover.yaw) * rover.speed * dt;
  if (!isBlocked(nx, rover.z)) rover.x = nx;
  if (!isBlocked(rover.x, nz)) rover.z = nz;
  rover.y = heightAt(rover.x, rover.z) + 0.02;
  rover.group.position.set(rover.x, rover.y, rover.z);
  rover.group.rotation.y = rover.yaw;
  const spin = rover.speed * dt * 2.4;
  for (const w of rover.wheels) w.rotation.x += spin;
}
