// Sun, moon fill, fog and a shadow frustum that follows the hero.

import * as THREE from 'three';

export function createLighting(scene) {
  const hemi = new THREE.HemisphereLight(0xc8e0ff, 0x7a6840, 0.78);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff1d0, 1.45);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.near = 2;
  sun.shadow.camera.far = 180;
  sun.shadow.camera.left = -52;
  sun.shadow.camera.right = 52;
  sun.shadow.camera.top = 52;
  sun.shadow.camera.bottom = -52;
  sun.shadow.bias = -0.0007;
  scene.add(sun);
  scene.add(sun.target);
  scene.fog = new THREE.FogExp2(0xb9d4ea, 0.0036);
  return { hemi, sun };
}

export function sunDirection(timeOfDay) {
  const a = timeOfDay * Math.PI * 2 - Math.PI * 0.5;
  return new THREE.Vector3(Math.cos(a), Math.sin(a), 0.32).normalize();
}

export function updateLighting(lights, scene, hero, timeOfDay, night, golden) {
  const dir = sunDirection(timeOfDay);
  lights.sun.position.set(hero.x + dir.x * 74, hero.y + Math.max(16, dir.y * 74), hero.z + dir.z * 74);
  lights.sun.target.position.set(hero.x, hero.y, hero.z);
  lights.sun.intensity = night > 0.55 ? 0.48 : 1.2 + golden * 0.4;
  lights.sun.color.set(night > 0.55 ? 0xb7c6ee : golden > 0.4 ? 0xffb86a : 0xfff1d0);
  lights.hemi.intensity = night > 0.55 ? 0.52 : 0.78;
  lights.hemi.color.set(night > 0.55 ? 0x6a7aaa : golden > 0.4 ? 0xffc090 : 0xc8e0ff);
  const fogCol = night > 0.55 ? 0x121a2c : golden > 0.4 ? 0xe8a878 : 0xb7d4ee;
  scene.fog.color.set(fogCol);
  scene.fog.density = night > 0.55 ? 0.0054 : golden > 0.4 ? 0.0038 : 0.0034;
  return dir;
}
