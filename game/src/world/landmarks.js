// Hand-built landmark groups: harbor town, mills, observatory, canopy, ruins, lighthouse, forge, snow shrine.

import * as THREE from 'three';
import { LANDMARKS, heightAt, SEA } from './terrain.js';

function mat(color, extras = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.72, metalness: 0.08, ...extras });
}

function add(group, mesh, x, y, z) {
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  group.add(mesh);
  return mesh;
}

function box(w, h, d, color) {
  return new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(color));
}
function cyl(rt, rb, h, color, seg = 10) {
  return new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat(color));
}
function cone(r, h, color, seg = 8) {
  return new THREE.Mesh(new THREE.ConeGeometry(r, h, seg), mat(color));
}
function sph(r, color) {
  return new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), mat(color));
}

function harborTown(g) {
  add(g, box(42, 0.7, 12, 0x8a6238), 0, 0.4, 16);
  const houses = [
    [-14, -6, 0xe8c98a, 0xb43a2c],
    [-2, -8, 0xd96a48, 0x2a6d8c],
    [12, -5, 0xf0d8a0, 0xc45a32],
    [8, 4, 0xcfe0c8, 0x3d6b4a],
  ];
  for (const [x, z, wall, roof] of houses) {
    add(g, box(10, 6.4, 8.5, wall), x, 3.4, z);
    add(g, cone(7.4, 3.8, roof, 4), x, 8.2, z).rotation.y = Math.PI / 4;
  }
  add(g, cyl(0.35, 0.4, 8, 0x5a3a22, 6), -6, 4, 18);
  add(g, box(7, 0.15, 3.4, 0xf2d15a), -6, 8.1, 18);
  add(g, box(6, 1.6, 2.4, 0x2d6f8c), 16, 1.2, 18);
  add(g, box(1.5, 1.3, 1.5, 0xc4842a), -8, 0.9, 20);
  add(g, box(1.5, 1.3, 1.5, 0xb87422), 4, 0.9, 21);
}

function windmills(g) {
  for (const [x, z, s] of [[-10, 2, 1], [8, -6, 1.15], [2, 10, 0.92]]) {
    add(g, cyl(1.8 * s, 2.3 * s, 13 * s, 0xefe4cc, 8), x, 6.5 * s, z);
    add(g, cone(3.2 * s, 3.4 * s, 0xa33a28, 8), x, 14.6 * s, z);
    const blades = new THREE.Group();
    blades.position.set(x, 12.2 * s, z + 2.3 * s);
    blades.add(box(0.28, 8.4 * s, 0.18, 0xf6efd8));
    const cross = box(8.4 * s, 0.28, 0.18, 0xf6efd8);
    blades.add(cross);
    blades.userData.spin = 0.7 + s * 0.2;
    g.add(blades);
    g.userData.spinners = g.userData.spinners || [];
    g.userData.spinners.push(blades);
  }
}

function observatory(g) {
  add(g, cyl(9, 10, 4, 0x4a4548, 12), 0, 2, 0);
  add(g, cyl(6.4, 6.8, 7, 0x8d8894, 12), 0, 7.4, 0);
  add(g, sph(6.6, 0xd4a24a), 0, 12.6, 0);
  add(g, box(1.4, 4.2, 6.2, 0x2a3038), 0, 13.4, 0);
}

function canopyCamp(g) {
  add(g, cyl(1.2, 1.5, 10, 0x5a3a22, 7), -8, 5, 0);
  add(g, sph(6.4, 0x1f8a3a), -8, 11.4, 0);
  add(g, cyl(1.3, 1.6, 11, 0x5a3a22, 7), 8, 5.5, 5);
  add(g, sph(7.0, 0x187a34), 8, 12.6, 5);
  add(g, cone(3.6, 3.4, 0xd4923a, 6), 0, 1.7, -7);
  add(g, cone(3.0, 3.0, 0x2f8f78, 6), 5, 1.5, -2);
}

function ruins(g) {
  add(g, box(24, 1.1, 18, 0x8aa39a), 0, 0.5, 0);
  add(g, box(18, 1.0, 13, 0x7a968e), 0, 1.5, 0);
  for (const x of [-7, -2.4, 2.4, 7]) {
    add(g, cyl(0.7, 0.8, 7, 0xc5d4ce, 8), x, 5, -5);
    add(g, cyl(0.7, 0.8, 7, 0xc5d4ce, 8), x, 5, 5);
  }
  add(g, box(18, 0.8, 12, 0xa8beb6), 0, 8.8, 0);
  add(g, cone(5.2, 3.4, 0x3d7f8c, 4), 0, 10.8, 0);
  add(g, sph(1.5, 0x3ad0e0), 0, 2.6, 0);
}

function lighthouse(g) {
  add(g, cyl(5.2, 5.8, 2.6, 0x8a8680, 10), 0, 1.3, 0);
  add(g, cyl(3.1, 3.5, 18, 0xf4f0e8, 12), 0, 11.6, 0);
  add(g, cyl(3.4, 3.4, 1.8, 0xd23a30, 12), 0, 16.2, 0);
  const lamp = add(g, cyl(3.8, 3.8, 3.0, 0x7ad4ea, 10), 0, 21.2, 0);
  lamp.material = mat(0x9ee7f5, { emissive: 0xffe08a, emissiveIntensity: 0.35, transparent: true, opacity: 0.85 });
  add(g, cone(4.2, 2.8, 0x2a3444, 10), 0, 24.2, 0);
  const glow = new THREE.PointLight(0xffe6a0, 0, 42, 2);
  glow.position.set(0, 21.4, 0);
  g.add(glow);
  g.userData.lamp = glow;
}

function forge(g) {
  add(g, cyl(8, 10, 3.2, 0x3a2420, 8), 0, 1.6, 0);
  add(g, box(10, 6, 8, 0x5a3028), 0, 5.2, 0);
  add(g, cone(7, 5, 0x2a1814, 6), 0, 10.4, 0);
  const fire = add(g, sph(1.6, 0xff7a2a), 0, 3.4, 4.2);
  fire.material = mat(0xff8a32, { emissive: 0xff5a12, emissiveIntensity: 1.2 });
  const glow = new THREE.PointLight(0xff7a32, 1.4, 28, 2);
  glow.position.set(0, 4, 4);
  g.add(glow);
}

function snowShrine(g) {
  add(g, cyl(4, 5, 2, 0xdde6ee, 8), 0, 1, 0);
  add(g, box(3.2, 6, 3.2, 0xeef4fa), 0, 5, 0);
  add(g, cone(3.4, 3.2, 0x9ec4e0, 4), 0, 9.4, 0).rotation.y = Math.PI / 4;
}

const BUILD = {
  harbor: harborTown,
  windmill: windmills,
  observatory,
  canopy: canopyCamp,
  ruins,
  lighthouse,
  forge,
  snow: snowShrine,
};

export function buildLandmarks() {
  const root = new THREE.Group();
  const lamps = [];
  const spinners = [];
  for (const lm of LANDMARKS) {
    const g = new THREE.Group();
    BUILD[lm.id](g);
    const y = Math.max(heightAt(lm.x, lm.z), SEA + 0.2);
    g.position.set(lm.x, y, lm.z);
    g.userData.landmark = lm;
    root.add(g);
    if (g.userData.lamp) lamps.push(g.userData.lamp);
    if (g.userData.spinners) spinners.push(...g.userData.spinners);
  }
  // docks already in harbor; add a simple span toward lighthouse
  return { root, lamps, spinners };
}

export function updateLandmarks(pack, dt, night) {
  for (const s of pack.spinners) s.rotation.z += dt * (s.userData.spin || 0.8);
  for (const lamp of pack.lamps) lamp.intensity = night * 2.4;
}
