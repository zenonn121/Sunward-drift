// Thermal glider: thick colored wing, leading-edge spar, keel and visible struts.

import * as THREE from 'three';
import { heightAt, isBlocked } from '../world/terrain.js';

function cloth(color, emissive = 0x000000) {
  return new THREE.MeshStandardMaterial({
    color, side: THREE.DoubleSide, roughness: 0.58, metalness: 0.02,
    emissive, emissiveIntensity: emissive ? 0.16 : 0,
  });
}

function panel(w, h, d, color, x, y, z, rz = 0) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), cloth(color, 0x6a4010));
  mesh.position.set(x, y, z);
  mesh.rotation.z = rz;
  return mesh;
}

export function createGlider() {
  const wing = new THREE.Group();
  const wood = new THREE.MeshStandardMaterial({ color: 0x6a4428, roughness: 0.7 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x3a2a1c, roughness: 0.65 });
  const left = panel(3.5, 0.22, 1.85, 0xffb43a, -1.85, 0.02, 0.05, 0.1);
  const right = panel(3.5, 0.22, 1.85, 0xffc85a, 1.85, 0.02, 0.05, -0.1);
  const insetL = panel(2.4, 0.08, 1.15, 0xfff1c4, -1.7, 0.12, 0.02, 0.1);
  const insetR = panel(2.4, 0.08, 1.15, 0xffe7a8, 1.7, 0.12, 0.02, -0.1);
  const tipL = panel(0.85, 0.16, 1.2, 0xe86a32, -3.85, 0.22, 0.0, 0.42);
  const tipR = panel(0.85, 0.16, 1.2, 0xe86a32, 3.85, 0.22, 0.0, -0.42);
  const lead = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 8.1, 8), wood);
  lead.rotation.z = Math.PI / 2;
  lead.position.set(0, 0.04, 0.92);
  const trail = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.05, 0.06), dark);
  trail.position.set(0, -0.02, -0.88);
  const spar = new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.1, 0.1), wood);
  spar.position.set(0, 0.02, 0.1);
  const keel = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 2.4), wood);
  keel.position.set(0, -0.02, 0);
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.15, 6), dark);
  mast.position.set(0, -0.55, 0.15);
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.5, 6), dark);
  bar.rotation.z = Math.PI / 2;
  bar.position.set(0, -1.05, 0.2);
  const strutL = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.7, 6), dark);
  strutL.position.set(-1.35, -0.55, 0.15);
  strutL.rotation.z = 0.72;
  const strutR = strutL.clone();
  strutR.position.x = 1.35;
  strutR.rotation.z = -0.72;
  const strutLb = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.45, 6), dark);
  strutLb.position.set(-0.85, -0.5, -0.35);
  strutLb.rotation.z = 0.55;
  strutLb.rotation.x = -0.35;
  const strutRb = strutLb.clone();
  strutRb.position.x = 0.85;
  strutRb.rotation.z = -0.55;
  wing.add(
    left, right, insetL, insetR, tipL, tipR, lead, trail, spar, keel,
    mast, bar, strutL, strutR, strutLb, strutRb,
  );
  wing.visible = false;
  wing.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  return { active: false, unlocked: false, vy: 0, wing, bank: 0 };
}

export function updateGlider(glider, hero, input, yawCam, dt) {
  glider.wing.visible = glider.active;
  if (!glider.active) return;
  const axis = input.axis();
  const fx = Math.sin(yawCam) * axis.y + Math.sin(yawCam - Math.PI / 2) * axis.x;
  const fz = Math.cos(yawCam) * axis.y + Math.cos(yawCam - Math.PI / 2) * axis.x;
  const speed = 14;
  const nx = hero.x + fx * speed * dt;
  const nz = hero.z + fz * speed * dt;
  if (!isBlocked(nx, hero.z) || heightAt(nx, hero.z) > 0) hero.x = nx;
  if (!isBlocked(hero.x, nz) || heightAt(hero.x, nz) > 0) hero.z = nz;
  glider.vy -= 2.4 * dt;
  if (input.held('jump')) glider.vy += 6.4 * dt;
  glider.vy = Math.max(-8, Math.min(4, glider.vy));
  hero.y += glider.vy * dt;
  const g = heightAt(hero.x, hero.z);
  if (hero.y < g + 0.2) {
    hero.y = g;
    glider.active = false;
    glider.vy = 0;
  }
  const steer = axis.x;
  glider.bank += ((-steer * 0.45) - glider.bank) * (1 - Math.exp(-6 * dt));
  hero.yaw = Math.atan2(fx || Math.sin(hero.yaw), fz || Math.cos(hero.yaw));
  hero.group.visible = true;
  hero.group.position.set(hero.x, hero.y, hero.z);
  hero.group.rotation.y = hero.yaw;
  hero.group.rotation.z = glider.bank;
  glider.wing.position.set(hero.x, hero.y + 2.55, hero.z);
  glider.wing.rotation.y = hero.yaw;
  glider.wing.rotation.z = glider.bank;
}
