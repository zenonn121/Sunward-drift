// Frame-rate independent third-person orbit with look-ahead, terrain clearance and shake offset.

import * as THREE from 'three';
import { heightAt } from '../world/terrain.js';

export function createCameraRig(camera) {
  return {
    yaw: 0.4, pitch: 0.32, dist: 11,
    target: new THREE.Vector3(),
    lead: new THREE.Vector3(),
    ready: false,
  };
}

function smooth(rate, dt) {
  return 1 - Math.exp(-rate * dt);
}

export function updateCameraRig(rig, camera, hero, look, wheel, dt, shake) {
  rig.yaw -= look.x * 0.005;
  rig.pitch = Math.max(0.10, Math.min(1.12, rig.pitch + look.y * 0.004));
  rig.dist = Math.max(6, Math.min(22, rig.dist + wheel * 0.012));
  const speed = Math.hypot(hero.vx || 0, hero.vz || 0);
  const leadGoal = new THREE.Vector3(Math.sin(hero.yaw || 0), 0, Math.cos(hero.yaw || 0)).multiplyScalar(Math.min(3.2, speed * 0.18));
  rig.lead.lerp(leadGoal, smooth(4.5, dt));
  const cp = Math.cos(rig.pitch);
  const focusX = hero.x + rig.lead.x;
  const focusZ = hero.z + rig.lead.z;
  const desired = new THREE.Vector3(
    focusX - Math.sin(rig.yaw) * rig.dist * cp,
    hero.y + 2.4 + Math.sin(rig.pitch) * rig.dist,
    focusZ - Math.cos(rig.yaw) * rig.dist * cp,
  );
  const ground = Math.max(heightAt(desired.x, desired.z), 0) + 2.1;
  if (desired.y < ground) desired.y = ground;
  if (!rig.ready || dt > 0.5) {
    camera.position.copy(desired);
    rig.target.set(focusX, hero.y + 1.7, focusZ);
    rig.ready = true;
  } else {
    camera.position.lerp(desired, smooth(7.5, dt));
    rig.target.lerp(new THREE.Vector3(focusX, hero.y + 1.7, focusZ), smooth(9, dt));
  }
  if (shake) {
    camera.position.x += shake.x;
    camera.position.y += shake.y;
  }
  camera.lookAt(rig.target);
  if (shake) camera.rotateZ(shake.roll);
}

export function snapCamera(rig, camera, hero) {
  rig.ready = false;
  updateCameraRig(rig, camera, hero, { x: 0, y: 0 }, 0, 1, null);
}
