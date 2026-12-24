// Mina: readable primitive figure with walk cycle, squash on land, stamina and travel modes.

import * as THREE from 'three';
import { heightAt, isBlocked } from '../world/terrain.js';

function limb(color, w = 0.22, h = 0.72) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, w), new THREE.MeshStandardMaterial({ color, roughness: 0.7 }));
  m.castShadow = true;
  return m;
}

export function createHero() {
  const group = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.42, 0.95, 8), new THREE.MeshStandardMaterial({ color: 0x1aa3a8, roughness: 0.62 }));
  body.position.y = 1.05;
  body.castShadow = true;
  const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.52, 0.38, 8), new THREE.MeshStandardMaterial({ color: 0x14787c }));
  skirt.position.y = 0.62;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 10), new THREE.MeshStandardMaterial({ color: 0xf0c49a }));
  head.position.y = 1.72;
  head.castShadow = true;
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.34, 10, 8), new THREE.MeshStandardMaterial({ color: 0x2a1c14 }));
  hair.position.set(0, 1.84, -0.02);
  hair.scale.set(1.05, 0.72, 1.1);
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.52, 0.06, 12), new THREE.MeshStandardMaterial({ color: 0xe8b84a }));
  brim.position.y = 1.96;
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 0.22, 10), new THREE.MeshStandardMaterial({ color: 0xf0c85a }));
  crown.position.y = 2.08;
  const scarf = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.16, 0.55), new THREE.MeshStandardMaterial({ color: 0xf0c040 }));
  scarf.position.y = 1.48;
  const cape = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.95, 0.08), new THREE.MeshStandardMaterial({ color: 0xf0c040, side: THREE.DoubleSide }));
  cape.position.set(0, 1.05, -0.32);
  const armL = limb(0x1aa3a8); armL.position.set(-0.48, 1.12, 0);
  const armR = limb(0x1aa3a8); armR.position.set(0.48, 1.12, 0);
  const legL = limb(0x2a3140, 0.2, 0.62); legL.position.set(-0.16, 0.32, 0);
  const legR = limb(0x2a3140, 0.2, 0.62); legR.position.set(0.16, 0.32, 0);
  const bootL = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.16, 0.34), new THREE.MeshStandardMaterial({ color: 0x3a2418 }));
  bootL.position.set(-0.16, 0.08, 0.04);
  const bootR = bootL.clone();
  bootR.position.x = 0.16;
  group.add(body, skirt, head, hair, brim, crown, scarf, cape, armL, armR, legL, legR, bootL, bootR);
  group.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  return {
    group, armL, armR, legL, legR, cape,
    x: 168, z: 448, y: 0, yaw: 3.2, vy: 0,
    stamina: 100, mode: 'foot', walk: 0, landPop: 0, wasAir: false,
  };
}

export function updateHero(hero, input, yawCam, dt, driving) {
  if (driving) {
    hero.group.visible = false;
    return { stepped: false, landed: false };
  }
  hero.group.visible = true;
  const axis = input.axis();
  const moving = Math.hypot(axis.x, axis.y) > 0.08;
  const sprint = input.held('sprint') && hero.stamina > 4;
  const pace = sprint ? 9.6 : 5.8;
  let stepped = false;
  if (moving) {
    const fx = Math.sin(yawCam) * axis.y + Math.sin(yawCam - Math.PI / 2) * axis.x;
    const fz = Math.cos(yawCam) * axis.y + Math.cos(yawCam - Math.PI / 2) * axis.x;
    const nx = hero.x + fx * pace * dt;
    const nz = hero.z + fz * pace * dt;
    if (!isBlocked(nx, hero.z)) hero.x = nx;
    if (!isBlocked(hero.x, nz)) hero.z = nz;
    hero.yaw = Math.atan2(fx, fz);
    const prev = hero.walk;
    hero.walk += dt * (sprint ? 13 : 8.5);
    if (Math.floor(prev / Math.PI) !== Math.floor(hero.walk / Math.PI)) stepped = true;
    if (sprint) hero.stamina = Math.max(0, hero.stamina - 18 * dt);
  } else {
    hero.stamina = Math.min(100, hero.stamina + 16 * dt);
  }
  const ground = heightAt(hero.x, hero.z);
  if (input.take('jump') && Math.abs(hero.y - ground) < 0.28) hero.vy = 5.6;
  hero.vy -= 16 * dt;
  hero.y += hero.vy * dt;
  let landed = false;
  if (hero.y < ground) {
    if (hero.wasAir && hero.vy < -2) landed = true;
    hero.y = ground;
    hero.vy = 0;
    hero.wasAir = false;
  } else if (hero.y > ground + 0.2) hero.wasAir = true;
  if (landed) hero.landPop = 0.16;
  if (hero.landPop > 0) hero.landPop = Math.max(0, hero.landPop - dt);
  const squash = hero.landPop > 0 ? 1 - hero.landPop * 1.4 : 1;
  hero.group.scale.set(1 / Math.sqrt(squash), squash, 1 / Math.sqrt(squash));
  hero.group.position.set(hero.x, hero.y, hero.z);
  hero.group.rotation.y = hero.yaw;
  const swing = Math.sin(hero.walk) * (moving ? 0.62 : 0.04);
  hero.armL.rotation.x = swing;
  hero.armR.rotation.x = -swing;
  hero.legL.rotation.x = -swing;
  hero.legR.rotation.x = swing;
  hero.cape.rotation.x = 0.12 + Math.sin(hero.walk * 0.5) * (moving ? 0.18 : 0.04);
  return { stepped, landed };
}
