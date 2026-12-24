// Image-based fill from the procedural sky, so metals and water pick up the horizon.

import * as THREE from 'three';

export function buildEnvironment(renderer, sky) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  const dome = sky.clone();
  dome.material = sky.material;
  envScene.add(dome);
  const target = pmrem.fromScene(envScene, 0.04);
  pmrem.dispose();
  return target.texture;
}
