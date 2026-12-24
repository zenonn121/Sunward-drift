// Thermal glider: a wide readable wing, banked flight and a landing check.

import * as THREE from 'three';
import { heightAt, isBlocked } from '../world/terrain.js';

export function createGlider() {
  const wing = new THREE.Group();
  const sail = new THREE.Mesh(
    new THREE.CircleGeometry(4.2, 3),
    new THREE.MeshStandardMaterial({ color: 0xffd056, side: THREE.DoubleSide, roughness: 0.48, emissive: 0x6a4810, emissiveIntensity: 0.18 }),
  );
  sail.rotation.x = -Math.PI / 2;
  sail.scale.set(1.55, 1, 0.85);
  const spar = new THREE.Mesh(new THREE.BoxGeometry(8.4, 0.1, 0.12), new THREE.MeshStandardMaterial({ color: 0x5a3a22 }));
  const keel = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 2.4), new THREE.MeshStandardMaterial({ color: 0x6a4428 }));
  wing.add(sail, spar, keel);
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
