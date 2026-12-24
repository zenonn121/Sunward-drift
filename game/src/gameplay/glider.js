// Thermal glider: third travel mode unlocked by crafting windcloth.

import { heightAt, isBlocked } from '../world/terrain.js';

export function createGlider() {
  return { active: false, unlocked: false, vy: 0 };
}

export function updateGlider(glider, hero, input, yawCam, dt) {
  if (!glider.active) return;
  const axis = input.axis();
  const fx = Math.sin(yawCam) * axis.y + Math.sin(yawCam - Math.PI / 2) * axis.x;
  const fz = Math.cos(yawCam) * axis.y + Math.cos(yawCam - Math.PI / 2) * axis.x;
  const nx = hero.x + fx * 11 * dt;
  const nz = hero.z + fz * 11 * dt;
  if (!isBlocked(nx, hero.z) || heightAt(nx, hero.z) > 0) hero.x = nx;
  if (!isBlocked(hero.x, nz) || heightAt(hero.x, nz) > 0) hero.z = nz;
  glider.vy -= 3.2 * dt;
  if (input.held('jump')) glider.vy += 6.5 * dt;
  hero.y += glider.vy * dt;
  const g = heightAt(hero.x, hero.z);
  if (hero.y < g + 0.2) {
    hero.y = g;
    glider.active = false;
    glider.vy = 0;
  }
  hero.yaw = Math.atan2(fx || Math.sin(hero.yaw), fz || Math.cos(hero.yaw));
}
