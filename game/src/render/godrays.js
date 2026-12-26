// Additive sun shafts that lift golden-hour and dawn shots without extra shadow cost.

import * as THREE from 'three';

export function createGodRays() {
  const root = new THREE.Group();
  const shafts = [];
  for (let i = 0; i < 6; i += 1) {
    const mat = new THREE.MeshBasicMaterial({
      color: 0xffe2a8, transparent: true, opacity: 0, depthWrite: false,
      blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(new THREE.ConeGeometry(2.8 + i * 0.4, 70, 8, 1, true), mat);
    mesh.rotation.x = Math.PI;
    root.add(mesh);
    shafts.push(mesh);
  }
  return { root, shafts };
}

export function updateGodRays(pack, camera, sunDir, night, weather, golden) {
  const wet = weather === 'storm' ? 0.12 : weather === 'rain' ? 0.3 : 1;
  const strength = Math.max(0, (1 - night) * wet * (0.07 + golden * 0.14));
  pack.root.position.copy(camera.position).addScaledVector(sunDir, 16);
  pack.root.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), sunDir.clone().normalize());
  pack.shafts.forEach((mesh, i) => {
    mesh.material.opacity = strength * (0.5 + (i % 3) * 0.1);
    mesh.position.set((i - 2.5) * 4.4, 6, (i % 2) * 3);
  });
}
