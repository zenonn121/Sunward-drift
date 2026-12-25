// Sun, moon fill, rim, fog and a shadow frustum that follows the hero.

import * as THREE from 'three';

export function createLighting(scene) {
  const hemi = new THREE.HemisphereLight(0xd4e8ff, 0xc4a46a, 1.05);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff1d0, 1.85);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1536, 1536);
  const rim = new THREE.DirectionalLight(0xb8dcff, 0.55);
  scene.add(rim);
  sun.shadow.camera.near = 2;
  sun.shadow.camera.far = 140;
  sun.shadow.camera.left = -48;
  sun.shadow.camera.right = 48;
  sun.shadow.camera.top = 48;
  sun.shadow.camera.bottom = -48;
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.03;
  scene.add(sun);
  scene.add(sun.target);
  scene.fog = new THREE.FogExp2(0xc5def2, 0.00085);
  return { hemi, sun, rim };
}

export function sunDirection(timeOfDay) {
  const a = timeOfDay * Math.PI * 2 - Math.PI * 0.5;
  return new THREE.Vector3(Math.cos(a), Math.sin(a), 0.28).normalize();
}

export function updateLighting(lights, scene, hero, timeOfDay, night, golden, weather = 'clear') {
  const dir = sunDirection(timeOfDay);
  const lift = Math.max(0.22, dir.y);
  const wet = weather === 'storm' ? 1 : weather === 'rain' ? 0.72 : 0;
  lights.sun.position.set(hero.x + dir.x * 78, hero.y + Math.max(22, lift * 78), hero.z + dir.z * 78);
  lights.sun.target.position.set(hero.x, hero.y, hero.z);
  lights.sun.intensity = night > 0.55 ? 0.78 : (1.7 + golden * 0.62) * (1 - wet * 0.38);
  lights.sun.color.set(night > 0.55 ? 0xc5d4f4 : wet > 0.4 ? 0xd5e2ee : golden > 0.35 ? 0xffc078 : 0xfff4dc);
  lights.hemi.intensity = night > 0.55 ? 0.62 : 1.15 - wet * 0.18;
  lights.hemi.color.set(night > 0.55 ? 0x8aa0d0 : wet > 0.4 ? 0xb7c6d4 : golden > 0.35 ? 0x9ec4ee : 0xd4e8ff);
  lights.hemi.groundColor.set(night > 0.55 ? 0x243044 : wet > 0.4 ? 0x6a7a68 : golden > 0.35 ? 0xc49258 : 0x8a9a58);
  if (lights.rim) {
    lights.rim.position.set(hero.x - dir.x * 36, hero.y + 16, hero.z - dir.z * 36);
    lights.rim.intensity = night > 0.55 ? 0.42 : 0.62 - wet * 0.18;
    lights.rim.color.set(night > 0.55 ? 0xa8c0f0 : 0xc4e4ff);
  }
  const fogCol = night > 0.55 ? 0x1a2844 : wet > 0.4 ? 0x9aafc0 : golden > 0.35 ? 0xf0c090 : 0xc5e0f4;
  scene.fog.color.set(fogCol);
  scene.fog.density = night > 0.55 ? 0.0017 : wet > 0.85 ? 0.0024 : wet > 0.4 ? 0.00155 : golden > 0.35 ? 0.00064 : 0.00074;
  return dir;
}
