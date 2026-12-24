// Sun, moon fill, fog and a shadow frustum that follows the hero.

import * as THREE from 'three';

export function createLighting(scene) {
  const hemi = new THREE.HemisphereLight(0xbcd8ff, 0x6a5a3a, 0.7);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff1d0, 1.35);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.near = 2;
  sun.shadow.camera.far = 160;
  sun.shadow.camera.left = -48;
  sun.shadow.camera.right = 48;
  sun.shadow.camera.top = 48;
  sun.shadow.camera.bottom = -48;
  sun.shadow.bias = -0.0008;
  scene.add(sun);
  scene.add(sun.target);
  scene.fog = new THREE.FogExp2(0xb9d4ea, 0.0048);
  return { hemi, sun };
}

export function sunDirection(timeOfDay) {
  const a = timeOfDay * Math.PI * 2 - Math.PI * 0.5;
  return new THREE.Vector3(Math.cos(a), Math.sin(a), 0.28).normalize();
}

export function updateLighting(lights, scene, hero, timeOfDay, night, golden) {
  const dir = sunDirection(timeOfDay);
  lights.sun.position.set(hero.x + dir.x * 70, hero.y + Math.max(18, dir.y * 70), hero.z + dir.z * 70);
  lights.sun.target.position.set(hero.x, hero.y, hero.z);
  lights.sun.intensity = night > 0.55 ? 0.28 : 1.15 + golden * 0.35;
  lights.sun.color.set(night > 0.55 ? 0x9bb0e0 : golden > 0.4 ? 0xffc078 : 0xfff1d0);
  lights.hemi.intensity = night > 0.55 ? 0.28 : 0.72;
  const fogCol = night > 0.55 ? 0x101828 : golden > 0.4 ? 0xe0a070 : 0xb9d4ea;
  scene.fog.color.set(fogCol);
  scene.fog.density = night > 0.55 ? 0.0062 : 0.0044;
  return dir;
}
