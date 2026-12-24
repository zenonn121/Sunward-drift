// Thermal glider: third travel mode unlocked by crafting windcloth, with a visible wing.

import * as THREE from 'three';
import { heightAt, isBlocked } from '../world/terrain.js';

export function createGlider() {
  const wing = new THREE.Group();
  const sail = new THREE.Mesh(
    new THREE.ConeGeometry(2.4, 0.18, 3),
    new THREE.MeshStandardMaterial({ color: 0xf0c85a, side: THREE.DoubleSide, roughness: 0.55 }),
  );
  sail.rotation.x = Math.PI / 2;
  sail.scale.set(1.3, 1, 0.7);
  const spar = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.06, 0.08), new THREE.MeshStandardMaterial({ color: 0x5a3a22 }));
  wing.add(sail, spar);
  wing.visible = false;
  return { active: false, unlocked: false, vy: 0, wing };
}

export function updateGlider(glider, hero, input, yawCam, dt) {
  glider.wing.visible = glider.active;
  if (!glider.active) return;
  const axis = input.axis();
  const fx = Math.sin(yawCam) * axis.y + Math.sin(yawCam - Math.PI / 2) * axis.x;
  const fz = Math.cos(yawCam) * axis.y + Math.cos(yawCam - Math.PI / 2) * axis.x;
  const nx = hero.x + fx * 12 * dt;
  const nz = hero.z + fz * 12 * dt;
  if (!isBlocked(nx, hero.z) || heightAt(nx, hero.z) > 0) hero.x = nx;
  if (!isBlocked(hero.x, nz) || heightAt(hero.x, nz) > 0) hero.z = nz;
  glider.vy -= 2.8 * dt;
  if (input.held('jump')) glider.vy += 6.2 * dt;
  hero.y += glider.vy * dt;
  const g = heightAt(hero.x, hero.z);
  if (hero.y < g + 0.2) {
    hero.y = g;
    glider.active = false;
    glider.vy = 0;
  }
  hero.yaw = Math.atan2(fx || Math.sin(hero.yaw), fz || Math.cos(hero.yaw));
  hero.group.visible = true;
  hero.group.position.set(hero.x, hero.y, hero.z);
  hero.group.rotation.y = hero.yaw;
  glider.wing.position.set(hero.x, hero.y + 2.3, hero.z);
  glider.wing.rotation.y = hero.yaw;
}
