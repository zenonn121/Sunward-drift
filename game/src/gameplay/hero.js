// Mina: primitive figure with a simple walk cycle, stamina and three travel modes.

import * as THREE from 'three';
import { heightAt, isBlocked } from '../world/terrain.js';

function limb(color) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.7, 0.22), new THREE.MeshStandardMaterial({ color }));
  m.castShadow = true;
  return m;
}

export function createHero() {
  const group = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.42, 1.15, 8), new THREE.MeshStandardMaterial({ color: 0x1aa3a8 }));
  body.position.y = 0.85;
  body.castShadow = true;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 8), new THREE.MeshStandardMaterial({ color: 0xf0c49a }));
  head.position.y = 1.62;
  head.castShadow = true;
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.34, 8, 6), new THREE.MeshStandardMaterial({ color: 0x2a1c14 }));
  hair.position.y = 1.74;
  const cape = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.85, 0.12), new THREE.MeshStandardMaterial({ color: 0xf0c040 }));
  cape.position.set(0, 0.95, -0.28);
  const armL = limb(0x1aa3a8); armL.position.set(-0.48, 0.95, 0);
  const armR = limb(0x1aa3a8); armR.position.set(0.48, 0.95, 0);
  const legL = limb(0x2a3140); legL.position.set(-0.18, 0.35, 0);
  const legR = limb(0x2a3140); legR.position.set(0.18, 0.35, 0);
  group.add(body, head, hair, cape, armL, armR, legL, legR);
  return {
    group, armL, armR, legL, legR,
    x: 168, z: 492, y: 0, yaw: 3.2, vy: 0,
    stamina: 100, mode: 'foot', walk: 0,
  };
}

export function updateHero(hero, input, yawCam, dt, driving) {
  if (driving) {
    hero.group.visible = false;
    return;
  }
  hero.group.visible = true;
  const axis = input.axis();
  const moving = Math.hypot(axis.x, axis.y) > 0.08;
  const sprint = input.held('sprint') && hero.stamina > 4;
  const pace = sprint ? 9.4 : 5.6;
  if (moving) {
    const fx = Math.sin(yawCam) * axis.y + Math.sin(yawCam - Math.PI / 2) * axis.x;
    const fz = Math.cos(yawCam) * axis.y + Math.cos(yawCam - Math.PI / 2) * axis.x;
    const nx = hero.x + fx * pace * dt;
    const nz = hero.z + fz * pace * dt;
    if (!isBlocked(nx, hero.z)) hero.x = nx;
    if (!isBlocked(hero.x, nz)) hero.z = nz;
    hero.yaw = Math.atan2(fx, fz);
    hero.walk += dt * (sprint ? 12 : 8);
    if (sprint) hero.stamina = Math.max(0, hero.stamina - 18 * dt);
  } else {
    hero.stamina = Math.min(100, hero.stamina + 14 * dt);
  }
  if (input.take('jump') && Math.abs(hero.y - heightAt(hero.x, hero.z)) < 0.25) hero.vy = 5.4;
  hero.vy -= 16 * dt;
  hero.y += hero.vy * dt;
  const g = heightAt(hero.x, hero.z);
  if (hero.y < g) { hero.y = g; hero.vy = 0; }
  hero.group.position.set(hero.x, hero.y, hero.z);
  hero.group.rotation.y = hero.yaw;
  const swing = Math.sin(hero.walk) * (moving ? 0.55 : 0);
  hero.armL.rotation.x = swing;
  hero.armR.rotation.x = -swing;
  hero.legL.rotation.x = -swing;
  hero.legR.rotation.x = swing;
}
