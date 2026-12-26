// Hover-skimmer, aero-fighter jet and rideable wyrm with simple arcade handling.

import * as THREE from 'three';
import { heightAt, isBlocked } from '../world/terrain.js';

function mat(color, extras = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.4, metalness: 0.3, ...extras });
}

function batWing(side, membrane, bone) {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.lineTo(side * 2.2, 1.5);
  shape.lineTo(side * 5.4, 0.35);
  shape.lineTo(side * 4.6, -1.15);
  shape.lineTo(side * 3.1, -0.35);
  shape.lineTo(side * 2.2, -1.55);
  shape.lineTo(side * 0.7, -0.55);
  shape.lineTo(0, 0);
  const wing = new THREE.Mesh(
    new THREE.ShapeGeometry(shape),
    new THREE.MeshStandardMaterial({ color: membrane, side: THREE.DoubleSide, roughness: 0.52 }),
  );
  wing.rotation.x = -Math.PI / 2;
  const group = new THREE.Group();
  group.add(wing);
  for (const [len, yaw] of [[4.8, 0.08], [3.6, -0.28], [2.4, -0.62]]) {
    const rib = new THREE.Mesh(new THREE.BoxGeometry(len, 0.07, 0.08), mat(bone));
    rib.position.set(side * len * 0.48, 0.05, -0.15);
    rib.rotation.y = side * yaw;
    group.add(rib);
  }
  return group;
}

function dragonMesh(bodyColor, wingColor) {
  const g = new THREE.Group();
  for (let i = 0; i < 6; i += 1) {
    const seg = new THREE.Mesh(new THREE.SphereGeometry(0.78 - i * 0.05, 12, 10), mat(bodyColor));
    seg.position.set(0, 0.22, 1.35 - i * 0.7);
    seg.scale.set(1.08, 0.82, 1.18);
    g.add(seg);
    const spine = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.46, 5), mat(wingColor));
    spine.position.set(0, 0.86, 1.35 - i * 0.7);
    g.add(spine);
  }
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.44, 1.55, 8), mat(bodyColor));
  neck.position.set(0, 0.95, 2.35);
  neck.rotation.x = 0.85;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.46, 12, 10), mat(bodyColor));
  head.position.set(0, 1.42, 3.15);
  head.scale.set(0.9, 0.82, 1.25);
  const snout = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.78, 6), mat(wingColor));
  snout.rotation.x = Math.PI / 2;
  snout.position.set(0, 1.28, 3.72);
  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffe08a }));
  eyeL.position.set(0.22, 1.55, 3.28);
  const eyeR = eyeL.clone();
  eyeR.position.x = -0.22;
  const hornL = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.9, 5), mat(0xf0e0b0));
  hornL.position.set(0.2, 1.92, 2.9);
  hornL.rotation.x = -0.45;
  const hornR = hornL.clone();
  hornR.position.x = -0.2;
  const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.3, 2.9, 7), mat(bodyColor));
  tail.rotation.x = Math.PI / 2;
  tail.position.set(0, 0.08, -3.15);
  const spade = new THREE.Mesh(new THREE.ConeGeometry(0.4, 0.75, 4), mat(wingColor));
  spade.rotation.x = -Math.PI / 2;
  spade.position.set(0, 0.08, -4.65);
  const wingL = batWing(1, 0xc43a32, wingColor);
  wingL.position.set(0.45, 0.5, 0.15);
  const wingR = batWing(-1, 0xc43a32, wingColor);
  wingR.position.set(-0.45, 0.5, 0.15);
  const saddle = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.16, 0.78), mat(0x6a3a22));
  saddle.position.set(0, 0.92, 0.2);
  g.add(neck, head, snout, eyeL, eyeR, hornL, hornR, tail, spade, wingL, wingR, saddle);
  g.userData.wings = [wingL, wingR];
  g.userData.mouth = new THREE.Vector3(0, 1.25, 4.05);
  return g;
}

function craft(kind) {
  const g = new THREE.Group();
  const visual = new THREE.Group();
  visual.rotation.y = kind === 'dragon' ? 0 : -Math.PI / 2;
  g.add(visual);
  if (kind === 'skimmer') {
    const hull = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.42, 1.7), mat(0xf08a32, { emissive: 0xa04810, emissiveIntensity: 0.25 }));
    hull.position.y = 0.58;
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.55, 1.15), mat(0xf4f0e4, { metalness: 0.35 }));
    cabin.position.set(-0.2, 1.0, 0);
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.62, 1.5, 8), mat(0xf4f0e4));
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
    visual.add(hull, cabin, nose, finL, finR, ring, glow);
  } else if (kind === 'jet') {
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.55, 4.6, 10), mat(0xf7f1e4, { metalness: 0.28, emissive: 0x3a3428, emissiveIntensity: 0.18 }));
    body.rotation.z = Math.PI / 2;
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.38, 1.3, 10), mat(0xf4f0e8, { metalness: 0.4 }));
    nose.rotation.z = -Math.PI / 2;
    nose.position.x = 2.9;
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.08, 0.18), mat(0xc43a32));
    stripe.position.set(0.2, 0.42, 0);
    const gold = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.06, 0.12), mat(0xf0d27a));
    gold.position.set(0.1, 0.5, 0);
    const canopy = new THREE.Mesh(
      new THREE.SphereGeometry(0.42, 12, 8),
      mat(0x3a88c8, { emissive: 0x1a5080, emissiveIntensity: 0.35, transparent: true, opacity: 0.72, metalness: 0.5 }),
    );
    canopy.scale.set(1.4, 0.7, 0.8);
    canopy.position.set(0.7, 0.38, 0);
    const wingShape = new THREE.Shape();
    wingShape.moveTo(0.6, 0);
    wingShape.lineTo(-1.4, 3.4);
    wingShape.lineTo(-2.1, 3.2);
    wingShape.lineTo(-0.8, 0);
    const wingL = new THREE.Mesh(new THREE.ShapeGeometry(wingShape), mat(0xe8e0d4, { side: THREE.DoubleSide }));
    wingL.rotation.x = -Math.PI / 2;
    wingL.position.y = 0.02;
    const wingR = wingL.clone();
    wingR.scale.z = -1;
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.9, 0.08), mat(0xc43a32));
    fin.position.set(-1.9, 0.5, 0);
    const engineL = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.26, 1.3, 8), mat(0x3a4450, { metalness: 0.55 }));
    engineL.rotation.z = Math.PI / 2;
    engineL.position.set(-1.6, -0.05, 0.85);
    const engineR = engineL.clone();
    engineR.position.z = -0.85;
    const trailL = new THREE.Mesh(new THREE.ConeGeometry(0.16, 3.8, 8), new THREE.MeshBasicMaterial({ color: 0x7af0ff, transparent: true, opacity: 0.88 }));
    trailL.rotation.z = Math.PI / 2;
    trailL.position.set(-3.6, -0.05, 0.85);
    const trailR = trailL.clone();
    trailR.material = new THREE.MeshBasicMaterial({ color: 0xffb060, transparent: true, opacity: 0.8 });
    trailR.position.z = -0.85;
    visual.add(body, nose, stripe, gold, canopy, wingL, wingR, fin, engineL, engineR, trailL, trailR);
    g.userData.trails = [trailL, trailR];
  } else {
    const wyrm = dragonMesh(0xb42222, 0x2a0c0c);
    visual.add(wyrm);
    g.userData.wings = wyrm.userData.wings;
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
        w.rotation.z = Math.sin(t * (v.ridden ? 8 : 2) + i) * (v.ridden ? 0.42 : 0.12) * (i ? -1 : 1);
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
  hero.y = vehicle.y + (vehicle.kind === 'dragon' ? 0.55 : 0.6);
  hero.yaw = vehicle.yaw;
}

export { dragonMesh };
