// Mina: readable explorer with a lit face, raised hat, scarf, cape and walk cycle.

import * as THREE from 'three';
import { heightAt, isBlocked } from '../world/terrain.js';

function mat(color, extras = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.62, metalness: 0.04, ...extras });
}

function limb(color, w, h) {
  const m = new THREE.Mesh(new THREE.CapsuleGeometry(w, h, 4, 8), mat(color));
  m.castShadow = true;
  return m;
}

export function createHero() {
  const group = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 0.5, 4, 10), mat(0x1aa8ae));
  body.position.y = 1.12;
  const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.5, 0.4, 12), mat(0x12787e));
  skirt.position.y = 0.72;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.29, 18, 14), mat(0xf3c7a2, { roughness: 0.48 }));
  head.position.set(0, 1.76, 0.02);
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.27, 12, 10), mat(0x2a1a14));
  hair.position.set(0, 1.86, -0.12);
  hair.scale.set(1.02, 0.7, 0.78);
  const lockL = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.16, 3, 6), mat(0x2a1a14));
  lockL.position.set(-0.22, 1.7, -0.02);
  const lockR = lockL.clone();
  lockR.position.x = 0.22;
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.48, 0.035, 18), mat(0xf0c24a));
  brim.position.set(0, 2.16, -0.02);
  brim.rotation.x = -0.42;
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.2, 12), mat(0xf6d36a));
  crown.position.set(0, 2.28, -0.04);
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.028, 6, 14), mat(0xc45a32));
  band.position.set(0, 2.2, -0.03);
  band.rotation.x = Math.PI / 2;
  const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.07, 8, 16), mat(0xffd24a, { roughness: 0.48 }));
  scarf.position.y = 1.48;
  scarf.rotation.x = Math.PI / 2;
  const scarfTail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.55, 0.045), mat(0xffc43a, { side: THREE.DoubleSide }));
  scarfTail.position.set(0.2, 1.2, -0.16);
  scarfTail.rotation.z = 0.35;
  const cape = new THREE.Mesh(new THREE.BoxGeometry(0.78, 1.12, 0.045), mat(0xf0b429, { side: THREE.DoubleSide, roughness: 0.55 }));
  cape.position.set(0, 1.06, -0.34);
  const pack = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.42, 0.2), mat(0x8a4a28));
  pack.position.set(0, 1.12, -0.28);
  const eyeWhiteL = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6), mat(0xfff8ee, { roughness: 0.35 }));
  eyeWhiteL.position.set(-0.09, 1.78, 0.25);
  const eyeWhiteR = eyeWhiteL.clone();
  eyeWhiteR.position.x = 0.09;
  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 6), mat(0x1a1814));
  eyeL.position.set(-0.09, 1.78, 0.295);
  const eyeR = eyeL.clone();
  eyeR.position.x = 0.09;
  const browL = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.018, 0.02), mat(0x2a1a14));
  browL.position.set(-0.09, 1.86, 0.27);
  const browR = browL.clone();
  browR.position.x = 0.09;
  const smile = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.012, 6, 10, Math.PI), mat(0xa85a48));
  smile.position.set(0, 1.66, 0.26);
  smile.rotation.x = Math.PI;
  const cheekL = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 6), mat(0xe89a88, { roughness: 0.6 }));
  cheekL.position.set(-0.16, 1.7, 0.22);
  cheekL.scale.set(1, 0.7, 0.5);
  const cheekR = cheekL.clone();
  cheekR.position.x = 0.16;
  const armL = limb(0x1aa8ae, 0.09, 0.42); armL.position.set(-0.44, 1.18, 0);
  const armR = limb(0x1aa8ae, 0.09, 0.42); armR.position.set(0.44, 1.18, 0);
  const legL = limb(0x2c3548, 0.10, 0.38); legL.position.set(-0.15, 0.38, 0);
  const legR = limb(0x2c3548, 0.10, 0.38); legR.position.set(0.15, 0.38, 0);
  const bootL = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.14, 0.34), mat(0x3a2418));
  bootL.position.set(-0.15, 0.08, 0.05);
  const bootR = bootL.clone();
  bootR.position.x = 0.15;
  group.add(
    body, skirt, head, hair, lockL, lockR, brim, crown, band, scarf, scarfTail, cape, pack,
    eyeWhiteL, eyeWhiteR, eyeL, eyeR, browL, browR, smile, cheekL, cheekR,
    armL, armR, legL, legR, bootL, bootR,
  );
  const faceFill = new THREE.PointLight(0xfff1dc, 3.4, 6.5, 1.6);
  faceFill.position.set(0.05, 1.72, 1.15);
  const faceRim = new THREE.PointLight(0xffd2a0, 1.6, 4.5, 2);
  faceRim.position.set(-0.55, 1.9, 0.35);
  group.add(faceFill, faceRim);
  group.scale.setScalar(1.28);
  group.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  return {
    group, armL, armR, legL, legR, cape, scarfTail, faceFill,
    x: 168, z: 448, y: 0, yaw: 3.2, vy: 0,
    stamina: 100, mode: 'foot', walk: 0, landPop: 0, wasAir: false, pose: '',
  };
}

export function poseHero(hero, pose) {
  hero.pose = pose;
  if (pose === 'cover') {
    hero.armL.rotation.x = -0.35;
    hero.armR.rotation.x = 0.55;
    hero.armR.rotation.z = -0.25;
    hero.legL.rotation.x = 0.18;
    hero.legR.rotation.x = -0.12;
    hero.cape.rotation.x = 0.28;
    hero.scarfTail.rotation.x = 0.4;
  } else if (pose === 'glide') {
    hero.armL.rotation.z = 1.15;
    hero.armR.rotation.z = -1.15;
    hero.armL.rotation.x = -0.2;
    hero.armR.rotation.x = -0.2;
    hero.legL.rotation.x = 0.35;
    hero.legR.rotation.x = 0.15;
    hero.cape.rotation.x = 0.7;
  } else if (pose === 'ride') {
    hero.armL.rotation.x = -0.55;
    hero.armR.rotation.x = -0.55;
    hero.legL.rotation.x = 0.85;
    hero.legR.rotation.x = 0.85;
    hero.cape.rotation.x = 0.35;
  } else if (pose === 'talk') {
    hero.armL.rotation.x = -0.15;
    hero.armR.rotation.x = 0.2;
    hero.cape.rotation.x = 0.16;
  }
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
  hero.group.scale.set(1.28 / Math.sqrt(squash), 1.28 * squash, 1.28 / Math.sqrt(squash));
  hero.group.position.set(hero.x, hero.y, hero.z);
  hero.group.rotation.y = hero.yaw;
  const swing = Math.sin(hero.walk) * (moving ? 0.62 : 0.05);
  hero.armL.rotation.x = swing;
  hero.armR.rotation.x = -swing;
  hero.legL.rotation.x = -swing;
  hero.legR.rotation.x = swing;
  hero.cape.rotation.x = 0.14 + Math.sin(hero.walk * 0.5) * (moving ? 0.2 : 0.05);
  hero.scarfTail.rotation.x = 0.2 + Math.sin(hero.walk * 0.7) * 0.12;
  return { stepped, landed };
}
