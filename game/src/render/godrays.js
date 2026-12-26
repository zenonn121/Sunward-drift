// Soft radial sun glow. Distance fog carries the atmosphere; no flat shaft planes.

import * as THREE from 'three';
import { sunGlowTexture } from './textures.js';

export function createGodRays() {
  const mat = new THREE.SpriteMaterial({
    map: sunGlowTexture(),
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    opacity: 0.55,
  });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(28, 28, 1);
  const root = new THREE.Group();
  root.add(sprite);
  return { root, sprite };
}

export function updateGodRays(pack, camera, sunDir, night, weather, golden) {
  const wet = weather === 'storm' ? 0.15 : weather === 'rain' ? 0.35 : 1;
  pack.sprite.material.opacity = Math.max(0.08, (1 - night) * wet * (0.28 + golden * 0.35));
  pack.sprite.position.copy(camera.position).addScaledVector(sunDir, 80);
  pack.sprite.scale.setScalar(22 + golden * 10);
}
