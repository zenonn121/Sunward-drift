// Turbo Solar Rover: open cab, hubbed wheels, headlights, roof rack and antenna.

import * as THREE from 'three';
import { heightAt, isBlocked } from '../world/terrain.js';

function paint(color, extras = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.46, metalness: 0.2, ...extras });
}

function wheel(x, z) {
  const g = new THREE.Group();
  const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.32, 14), paint(0x17181a, { roughness: 0.88, metalness: 0.04 }));
  tire.rotation.z = Math.PI / 2;
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.34, 10), paint(0xe8d7a2, { metalness: 0.62, roughness: 0.32 }));
  rim.rotation.z = Math.PI / 2;
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.38, 8), paint(0xfff4d0, { metalness: 0.7, roughness: 0.28 }));
  hub.rotation.z = Math.PI / 2;
  const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.4, 0.05), paint(0xc4a45a, { metalness: 0.5 }));
  g.add(tire, rim, hub, spoke);
  g.position.set(x, 0.46, z);
  return { group: g, tire };
}

export function createRover() {
  const g = new THREE.Group();
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(3.15, 0.32, 1.62), paint(0xf0b429));
  chassis.position.y = 0.62;
  const skirt = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.18, 1.78), paint(0x2a3136));
  skirt.position.y = 0.42;
  const panelL = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.28, 0.08), paint(0x1f8aa8));
  panelL.position.set(-0.15, 0.78, 0.84);
  const panelR = panelL.clone();
  panelR.position.z = -0.84;
  const hood = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.22, 1.42), paint(0xffd15a));
  hood.position.set(1.05, 0.9, 0);
  hood.rotation.z = -0.16;
  const nose = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.34, 1.5), paint(0xe09a20));
  nose.position.set(1.58, 0.7, 0);
  const cabFloor = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.08, 1.28), paint(0x3a444c));
  cabFloor.position.set(-0.28, 0.86, 0);
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.38, 0.7), paint(0x8a3a28));
  seat.position.set(-0.42, 1.08, 0);
  const dash = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.28, 1.1), paint(0x243038));
  dash.position.set(0.28, 1.12, 0);
  const pillarL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.72, 0.08), paint(0x2c3338, { metalness: 0.4 }));
  pillarL.position.set(0.22, 1.42, 0.58);
  const pillarR = pillarL.clone();
  pillarR.position.z = -0.58;
  const pillarLb = pillarL.clone();
  pillarLb.position.set(-0.78, 1.42, 0.58);
  const pillarRb = pillarL.clone();
  pillarRb.position.set(-0.78, 1.42, -0.58);
  const glass = new THREE.Mesh(
    new THREE.BoxGeometry(0.05, 0.5, 1.12),
    paint(0xd7f6ff, { transparent: true, opacity: 0.42, metalness: 0.35, roughness: 0.12 }),
  );
  glass.position.set(0.26, 1.4, 0);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.07, 1.32), paint(0x2f6f86));
  roof.position.set(-0.28, 1.8, 0);
  const rackA = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.05, 0.06), paint(0x3a4046, { metalness: 0.5 }));
  rackA.position.set(-0.28, 1.92, 0.42);
  const rackB = rackA.clone();
  rackB.position.z = -0.42;
  const rackC = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.05, 0.9), paint(0x3a4046, { metalness: 0.5 }));
  rackC.position.set(-0.7, 1.92, 0);
  const rackD = rackC.clone();
  rackD.position.x = 0.14;
  const panel = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.035, 0.72), paint(0x3ad0e8, { emissive: 0x1a88a0, emissiveIntensity: 0.85 }));
  panel.position.set(-0.28, 1.96, 0);
  const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1.05, 6), paint(0xe4e8ec, { metalness: 0.65 }));
  antenna.position.set(-0.78, 2.4, 0.46);
  const tip = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), paint(0xff5a3c, { emissive: 0xff3a20, emissiveIntensity: 0.7 }));
  tip.position.set(-0.78, 2.94, 0.46);
  const bumper = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.18, 1.7), paint(0x242628, { metalness: 0.35 }));
  bumper.position.set(1.72, 0.48, 0);
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.07, 0.07), paint(0xfff6dc));
  stripe.position.set(0.05, 0.8, 0.86);
  const fenderL = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.1, 0.28), paint(0xd49220));
  fenderL.position.set(1.05, 0.78, 0.92);
  const fenderR = fenderL.clone();
  fenderR.position.z = -0.92;
  g.add(
    chassis, skirt, panelL, panelR, hood, nose, cabFloor, seat, dash,
    pillarL, pillarR, pillarLb, pillarRb, glass, roof, rackA, rackB, rackC, rackD,
    panel, antenna, tip, bumper, stripe, fenderL, fenderR,
  );
  const wheels = [];
  for (const [x, z] of [[-0.95, 0.98], [1.05, 0.98], [-0.95, -0.98], [1.05, -0.98]]) {
    const w = wheel(x, z);
    g.add(w.group);
    wheels.push(w.tire);
  }
  for (const z of [-0.46, 0.46]) {
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), paint(0xfff8e0, { emissive: 0xffe08a, emissiveIntensity: 1.15 }));
    lamp.position.set(1.7, 0.74, z);
    const housing = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.08, 10), paint(0x2a2c30, { metalness: 0.4 }));
    housing.rotation.z = Math.PI / 2;
    housing.position.set(1.64, 0.74, z);
    g.add(lamp, housing);
  }
  const glow = new THREE.PointLight(0xffe2a0, 1.4, 8, 2);
  glow.position.set(2.1, 0.8, 0);
  g.add(glow);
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
