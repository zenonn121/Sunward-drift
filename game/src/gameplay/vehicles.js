// Hover-skimmer, aero-fighter jet and rideable wyrm with simple arcade handling.

import * as THREE from 'three';
import { heightAt, isBlocked } from '../world/terrain.js';

function mat(color, extras = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.4, metalness: 0.3, ...extras });
}

function dragonMesh(bodyColor, wingColor) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.95, 3.4, 5, 10), mat(bodyColor));
  body.rotation.z = Math.PI / 2;
  const belly = new THREE.Mesh(new THREE.CapsuleGeometry(0.62, 2.6, 4, 8), mat(0xf0c070));
  belly.rotation.z = Math.PI / 2;
  belly.position.y = -0.28;
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.48, 1.8, 8), mat(bodyColor));
  neck.position.set(2.15, 0.7, 0);
  neck.rotation.z = -0.7;
  const head = new THREE.Mesh(new THREE.ConeGeometry(0.48, 1.35, 7), mat(wingColor));
  head.rotation.z = -Math.PI / 2;
  head.position.set(3.15, 1.15, 0);
  const hornL = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.7, 5), mat(0xf0e0b0));
  hornL.position.set(2.85, 1.7, 0.22);
  hornL.rotation.z = -0.4;
  const hornR = hornL.clone();
  hornR.position.z = -0.22;
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.38, 2.6, 7), mat(bodyColor));
  tail.rotation.z = Math.PI / 2;
  tail.position.set(-2.8, 0.1, 0);
  const wingL = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.1, 6.2), mat(wingColor, { side: THREE.DoubleSide }));
  wingL.position.set(-0.2, 0.45, 3.1);
  const wingR = wingL.clone();
  wingR.position.z = -3.1;
  const membraneL = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.04, 3.4), mat(0xc43a3a, { side: THREE.DoubleSide, transparent: true, opacity: 0.85 }));
  membraneL.position.set(-0.1, 0.38, 2.1);
  const membraneR = membraneL.clone();
  membraneR.position.z = -2.1;
  const legL = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 1.1, 6), mat(wingColor));
  legL.position.set(0.4, -0.85, 0.55);
  const legR = legL.clone();
  legR.position.z = -0.55;
  g.add(body, belly, neck, head, hornL, hornR, tail, wingL, wingR, membraneL, membraneR, legL, legR);
  g.userData.wings = [wingL, wingR, membraneL, membraneR];
  return g;
}

function craft(kind) {
  const g = new THREE.Group();
  if (kind === 'skimmer') {
    const hull = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.42, 1.7), mat(0x2ec8e0, { emissive: 0x1a88a0, emissiveIntensity: 0.45 }));
    hull.position.y = 0.58;
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.55, 1.15), mat(0xf0d27a, { metalness: 0.4 }));
    cabin.position.set(-0.2, 1.0, 0);
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.62, 1.5, 8), mat(0xf0d27a));
    nose.rotation.z = -Math.PI / 2;
    nose.position.set(2.4, 0.58, 0);
    const finL = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.08, 1.5), mat(0x1a88a0));
    finL.position.set(-1.4, 0.7, 1.15);
    const finR = finL.clone();
    finR.position.z = -1.15;
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(1.5, 0.08, 8, 18),
      new THREE.MeshBasicMaterial({ color: 0x7af0ff, transparent: true, opacity: 0.7 }),
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.22;
    const glow = new THREE.PointLight(0x6ae8ff, 1.4, 12, 2);
    glow.position.y = 0.3;
    g.add(hull, cabin, nose, finL, finR, ring, glow);
  } else if (kind === 'jet') {
    const body = new THREE.Mesh(new THREE.ConeGeometry(0.72, 4.8, 10), mat(0xf4fbff, { metalness: 0.45, emissive: 0x88c8e8, emissiveIntensity: 0.25 }));
    body.rotation.z = -Math.PI / 2;
    const cockpit = new THREE.Mesh(new THREE.SphereGeometry(0.42, 10, 8), mat(0x3ad0ff, { emissive: 0x1a88c8, emissiveIntensity: 0.6, transparent: true, opacity: 0.85 }));
    cockpit.position.set(0.6, 0.35, 0);
    const wing = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.1, 5.2), mat(0x2a78b8));
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.9, 0.1), mat(0x2a78b8));
    tail.position.set(-2.0, 0.45, 0);
    const engineL = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 1.1, 8), mat(0x3a4450, { metalness: 0.6 }));
    engineL.rotation.z = Math.PI / 2;
    engineL.position.set(-1.7, 0, 0.7);
    const engineR = engineL.clone();
    engineR.position.z = -0.7;
    const trailL = new THREE.Mesh(new THREE.ConeGeometry(0.28, 4.6, 8), new THREE.MeshBasicMaterial({ color: 0x9af6ff, transparent: true, opacity: 0.9 }));
    trailL.rotation.z = Math.PI / 2;
    trailL.position.set(-3.4, 0, 0.7);
    const trailR = trailL.clone();
    trailR.position.z = -0.7;
    g.add(body, cockpit, wing, tail, engineL, engineR, trailL, trailR);
    g.userData.trails = [trailL, trailR];
  } else {
    g.add(dragonMesh(0xb42222, 0x2a0c0c));
  }
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  return g;
}

export function createVehicles() {
  const skimmer = { kind: 'skimmer', group: craft('skimmer'), x: 176, z: 456, y: 0, yaw: 0.4, speed: 0, ridden: false };
  const jet = { kind: 'jet', group: craft('jet'), x: 188, z: 444, y: 0, yaw: 3.2, speed: 0, ridden: false };
  const dragon = { kind: 'dragon', group: craft('dragon'), x: 156, z: 454, y: 0, yaw: -0.4, speed: 0, ridden: false };
  skimmer.y = heightAt(skimmer.x, skimmer.z);
  jet.y = heightAt(jet.x, jet.z) + 1.2;
  dragon.y = heightAt(dragon.x, dragon.z);
  return { skimmer, jet, dragon, active: null, list: [skimmer, jet, dragon] };
}

export function nearestVehicle(pack, x, z, max = 6) {
  let best = null;
  let bestD = max;
  for (const v of pack.list) {
    const d = Math.hypot(v.x - x, v.z - z);
    if (d < bestD) { best = v; bestD = d; }
  }
  return best;
}

export function boardVehicle(pack, vehicle) {
  if (pack.active) pack.active.ridden = false;
  pack.active = vehicle;
  vehicle.ridden = true;
}

export function leaveVehicle(pack, hero) {
  if (!pack.active) return;
  const v = pack.active;
  v.ridden = false;
  v.speed = 0;
  hero.x = v.x + 2.2;
  hero.z = v.z + 1.2;
  hero.y = heightAt(hero.x, hero.z);
  pack.active = null;
}

export function updateVehicles(pack, input, yawCam, dt, t) {
  for (const v of pack.list) {
    v.group.position.set(v.x, v.y, v.z);
    v.group.rotation.y = v.yaw;
    if (v.group.userData.trails) {
      v.group.userData.trails.forEach((tr, i) => {
        tr.scale.x = v.ridden ? 1.35 + Math.sin(t * 18 + i) * 0.28 : 0.25;
      });
    }
    if (v.group.userData.wings) {
      v.group.userData.wings.forEach((w, i) => {
        w.rotation.x = Math.sin(t * (v.ridden ? 8 : 2) + i) * (v.ridden ? 0.48 : 0.12);
      });
    }
  }
  const v = pack.active;
  if (!v) return null;
  const axis = input.axis();
  const boost = input.held('sprint') || input.held('jump');
  const pace = v.kind === 'jet' ? (boost ? 38 : 26) : v.kind === 'dragon' ? (boost ? 28 : 18) : (boost ? 24 : 16);
  if (Math.hypot(axis.x, axis.y) > 0.08) {
    const fx = Math.sin(yawCam) * axis.y + Math.sin(yawCam - Math.PI / 2) * axis.x;
    const fz = Math.cos(yawCam) * axis.y + Math.cos(yawCam - Math.PI / 2) * axis.x;
    v.yaw = Math.atan2(fx, fz);
    const nx = v.x + fx * pace * dt;
    const nz = v.z + fz * pace * dt;
    if (!isBlocked(nx, v.z) || v.kind !== 'skimmer') v.x = nx;
    if (!isBlocked(v.x, nz) || v.kind !== 'skimmer') v.z = nz;
    v.speed = pace;
  } else v.speed *= 0.9;
  const ground = heightAt(v.x, v.z);
  if (v.kind === 'skimmer') v.y = Math.max(ground, 0.2) + 0.55;
  else {
    const lift = input.held('jump') ? 10 : input.held('back') ? -8 : 0;
    v.y += lift * dt;
    const floor = v.kind === 'jet' ? ground + 4 : ground + 3;
    v.y = Math.max(floor, Math.min(ground + 48, v.y));
  }
  return v;
}

export function syncRider(hero, vehicle) {
  if (!vehicle) return;
  hero.x = vehicle.x;
  hero.z = vehicle.z;
  hero.y = vehicle.y + (vehicle.kind === 'dragon' ? 1.15 : 0.6);
  hero.yaw = vehicle.yaw;
}

export { dragonMesh };
