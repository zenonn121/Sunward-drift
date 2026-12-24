// Smoothed third-person camera that stays above terrain and frames the horizon.

import * as THREE from 'three';
import { heightAt } from '../world/terrain.js';

export function createCameraRig(camera) {
  return { yaw: 0.4, pitch: 0.32, dist: 11, target: new THREE.Vector3() };
}

export function updateCameraRig(rig, camera, hero, look, wheel, dt) {
  rig.yaw -= look.x * 0.005;
  rig.pitch = Math.max(0.08, Math.min(1.15, rig.pitch + look.y * 0.004));
  rig.dist = Math.max(5.5, Math.min(20, rig.dist + wheel * 0.012));
  const cp = Math.cos(rig.pitch);
  const desired = new THREE.Vector3(
    hero.x - Math.sin(rig.yaw) * rig.dist * cp,
    hero.y + 2.3 + Math.sin(rig.pitch) * rig.dist,
    hero.z - Math.cos(rig.yaw) * rig.dist * cp,
  );
  const ground = Math.max(heightAt(desired.x, desired.z), 0) + 2.2;
  if (desired.y < ground) desired.y = ground;
  camera.position.lerp(desired, 1 - Math.pow(0.001, dt));
  rig.target.lerp(new THREE.Vector3(hero.x, hero.y + 1.6, hero.z), 1 - Math.pow(0.0008, dt));
  camera.lookAt(rig.target);
}
