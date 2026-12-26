// Sunward Harbor: cobbled avenue, half-timbered houses, bunting, fountain, balloons, horse and townsfolk.

import * as THREE from 'three';
import { heightAt } from './terrain.js';
import { cobbleTexture, shingleTexture, timberTexture } from '../render/textures.js';

const cobble = cobbleTexture();
cobble.repeat.set(8, 8);

function mat(color, extras = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.58, metalness: 0.05, ...extras });
}

function add(g, mesh, x, y, z) {
  mesh.position.set(x, y, z);
  mesh.castShadow = false;
  mesh.receiveShadow = true;
  g.add(mesh);
  return mesh;
}

function house(wall, roof, w, d, h) {
  const g = new THREE.Group();
  const wallMap = timberTexture(wall);
  wallMap.repeat.set(1.4, 1.2);
  const wallMat = new THREE.MeshStandardMaterial({ map: wallMap, roughness: 0.62 });
  add(g, new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wallMat), 0, h / 2, 0);
  const roofMap = shingleTexture(roof);
  roofMap.repeat.set(2, 1.4);
  const roofMat = new THREE.MeshStandardMaterial({ map: roofMap, roughness: 0.55 });
  const left = new THREE.Mesh(new THREE.BoxGeometry(w * 0.66, 0.22, d + 0.7), roofMat);
  left.rotation.z = 0.62;
  left.position.set(-w * 0.22, h + 0.62, 0);
  const right = left.clone();
  right.rotation.z = -0.62;
  right.position.x = w * 0.22;
  g.add(left, right);
  const glow = new THREE.MeshStandardMaterial({ color: 0xffe2a0, emissive: 0xffc46a, emissiveIntensity: 0.85 });
  add(g, new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.95, 0.08), glow), -w * 0.26, h * 0.58, d / 2 + 0.06);
  add(g, new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.95, 0.08), glow), w * 0.26, h * 0.58, d / 2 + 0.06);
  const awning = new THREE.Mesh(new THREE.BoxGeometry(w * 0.72, 0.08, 1.1), mat(0xe85a4a));
  awning.position.set(0, 2.35, d / 2 + 0.45);
  awning.rotation.x = -0.18;
  g.add(awning);
  return g;
}

function stall(color) {
  const g = new THREE.Group();
  add(g, new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.1, 2.2), mat(0x8a5a32)), 0, 0.55, 0);
  for (let i = 0; i < 6; i += 1) {
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.1, 2.5), mat(i % 2 ? 0xfff4dc : color));
    stripe.position.set(-1.3 + i * 0.52, 2.15, 0);
    g.add(stripe);
  }
  add(g, new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.1, 6), mat(0xefe6d2)), -1.45, 1.08, 1.0);
  add(g, new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.1, 6), mat(0xefe6d2)), 1.45, 1.08, 1.0);
  return g;
}

function person(color) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.26, 0.52, 3, 8), mat(color));
  body.position.y = 0.74;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.21, 10, 8), mat(0xf0c49a));
  head.position.y = 1.32;
  g.add(body, head);
  return g;
}

function horse() {
  const g = new THREE.Group();
  const hide = mat(0x8a5a32);
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.38, 1.15, 4, 8), hide);
  body.rotation.z = Math.PI / 2;
  body.position.y = 1.05;
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 0.7, 6), hide);
  neck.position.set(0.7, 1.45, 0);
  neck.rotation.z = -0.6;
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.28, 0.24), hide);
  head.position.set(1.05, 1.62, 0);
  const mane = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.4, 0.08), mat(0x2a1a14));
  mane.position.set(0.62, 1.7, 0);
  g.add(body, neck, head, mane);
  for (const [x, z] of [[-0.4, 0.22], [-0.4, -0.22], [0.4, 0.22], [0.4, -0.22]]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.85, 6), mat(0x6a4024));
    leg.position.set(x, 0.42, z);
    g.add(leg);
  }
  return g;
}

function windmill() {
  const g = new THREE.Group();
  add(g, new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.8, 13, 10), mat(0xf3ead6)), 0, 6.5, 0);
  add(g, new THREE.Mesh(new THREE.ConeGeometry(3.4, 3.2, 8), mat(0xb43a2c)), 0, 14.4, 0);
  const blades = new THREE.Group();
  blades.position.set(0, 12.1, 2.5);
  for (let i = 0; i < 4; i += 1) {
    const arm = new THREE.Group();
    arm.rotation.z = (i * Math.PI) / 2;
    const spar = new THREE.Mesh(new THREE.BoxGeometry(0.16, 8.6, 0.16), mat(0x6a4a30));
    spar.position.y = 4.4;
    const cloth = new THREE.Mesh(new THREE.BoxGeometry(1.55, 6.6, 0.06), mat(0xf6efe0));
    cloth.position.set(0.72, 4.6, 0.04);
    arm.add(spar, cloth);
    blades.add(arm);
  }
  g.add(blades);
  g.userData.blades = blades;
  return g;
}

export function buildCapital() {
  const root = new THREE.Group();
  root.position.set(168, heightAt(168, 468), 468);

  const street = new THREE.Mesh(
    new THREE.PlaneGeometry(18, 52),
    new THREE.MeshStandardMaterial({ map: cobble, roughness: 0.86 }),
  );
  street.rotation.x = -Math.PI / 2;
  street.position.y = 0.18;
  street.receiveShadow = true;
  root.add(street);
  const plaza = new THREE.Mesh(
    new THREE.CircleGeometry(16, 28),
    new THREE.MeshStandardMaterial({ map: cobble, roughness: 0.84 }),
  );
  plaza.rotation.x = -Math.PI / 2;
  plaza.position.set(0, 0.2, 6);
  plaza.receiveShadow = true;
  root.add(plaza);

  const fountain = new THREE.Group();
  add(fountain, new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.9, 0.7, 18), mat(0xe0cc9a)), 0, 0.42, 0);
  const water = new THREE.Mesh(
    new THREE.CylinderGeometry(2.6, 2.6, 0.18, 18),
    mat(0x4ec4e0, { emissive: 0x2aa0c8, emissiveIntensity: 0.75, transparent: true, opacity: 0.88 }),
  );
  water.position.y = 0.8;
  fountain.add(water);
  add(fountain, new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.44, 2.5, 10), mat(0xf0e0b0)), 0, 1.85, 0);
  const spray = new THREE.Mesh(
    new THREE.SphereGeometry(0.58, 12, 10),
    mat(0xb8f0ff, { emissive: 0x7ad8ff, emissiveIntensity: 0.9, transparent: true, opacity: 0.75 }),
  );
  spray.position.y = 3.25;
  fountain.add(spray);
  fountain.position.set(0, 0, 6);
  root.add(fountain);

  const walls = ['#f0d2a0', '#e8b48a', '#dce8c8', '#f2c8c0', '#d8c8f0', '#f4e0b0', '#c8e0f0'];
  const roofs = ['#b43a32', '#3a6a8a', '#8a3a4a', '#3a7a58', '#c46a2a'];
  const left = [-11.5, -11.2, -11.8, -11.4, -11.6];
  const right = [11.5, 11.3, 11.7, 11.4, 11.6];
  for (let i = 0; i < 5; i += 1) {
    const z = -16 + i * 8;
    const lh = house(walls[i % walls.length], roofs[i % roofs.length], 6.4, 6.2, 5.1 + (i % 2) * 0.4);
    lh.position.set(left[i], 0, z);
    lh.rotation.y = Math.PI / 2;
    root.add(lh);
    const rh = house(walls[(i + 2) % walls.length], roofs[(i + 1) % roofs.length], 6.4, 6.2, 5.0 + (i % 3) * 0.3);
    rh.position.set(right[i], 0, z);
    rh.rotation.y = -Math.PI / 2;
    root.add(rh);
  }

  [[-5.5, -2, 0xe85a4a], [5.5, -2, 0x3a8ad0], [-5.5, 12, 0xf0c43a], [5.5, 12, 0x5aba6a]].forEach(([x, z, c]) => {
    const s = stall(c);
    s.position.set(x, 0, z);
    s.rotation.y = x < 0 ? Math.PI / 2 : -Math.PI / 2;
    root.add(s);
  });

  const flags = [];
  const bunting = [0xff5a4a, 0xffd24a, 0x4ad0ff, 0xff8ad0, 0x7dff8a];
  for (let row = 0; row < 5; row += 1) {
    const z = -14 + row * 7;
    for (let i = 0; i < 7; i += 1) {
      const t = i / 6;
      const flag = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.42, 0.04), mat(bunting[(row + i) % 5]));
      const sag = Math.sin(t * Math.PI) * 0.55;
      flag.position.set(-8 + t * 16, 6.1 - sag, z);
      flag.rotation.y = row % 2 ? 0.4 : -0.4;
      root.add(flag);
      flags.push(flag);
    }
  }

  const balloons = [];
  for (let i = 0; i < 5; i += 1) {
    const b = new THREE.Group();
    const bag = new THREE.Mesh(
      new THREE.SphereGeometry(2.4, 14, 12),
      mat([0xff6a4a, 0xffd24a, 0x4ab0ff, 0xff8ad0, 0x7dff9a][i], { roughness: 0.42 }),
    );
    bag.scale.y = 1.22;
    const basket = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.7, 1.15), mat(0x8a5a32));
    basket.position.y = -3.2;
    b.add(bag, basket);
    b.position.set(-16 + i * 8, 18 + (i % 3) * 1.6, 10 + (i % 2) * 8);
    root.add(b);
    balloons.push(b);
  }

  const folk = [];
  const colors = [0xc45a78, 0x3a7a58, 0xb07a32, 0x4a6aaa, 0xc4783a, 0x6a58c8, 0xd4783a, 0x2a8a8a];
  for (let i = 0; i < 12; i += 1) {
    const p = person(colors[i % colors.length]);
    root.add(p);
    folk.push({ mesh: p, a: i * 0.5, r: 5.2 + (i % 4) * 1.3 });
  }

  const mount = horse();
  mount.position.set(4.2, 0, -8);
  mount.rotation.y = -0.4;
  root.add(mount);

  const arch = new THREE.Group();
  add(arch, new THREE.Mesh(new THREE.BoxGeometry(1.4, 9.4, 1.4), mat(0xe8d7a2)), -5.2, 4.7, 0);
  add(arch, new THREE.Mesh(new THREE.BoxGeometry(1.4, 9.4, 1.4), mat(0xe8d7a2)), 5.2, 4.7, 0);
  add(arch, new THREE.Mesh(new THREE.BoxGeometry(12.4, 1.3, 1.6), mat(0xd4b46a)), 0, 9.6, 0);
  arch.position.set(0, 0, 22);
  root.add(arch);

  const mill = windmill();
  mill.position.set(14, 0, 26);
  root.add(mill);

  return { root, fountain, spray, flags, balloons, folk, water, mill, horse: mount };
}

export function updateCapital(pack, t) {
  pack.spray.position.y = 3.25 + Math.sin(t * 4) * 0.14;
  pack.balloons.forEach((b, i) => {
    b.position.y = 18 + (i % 3) * 1.6 + Math.sin(t * 0.6 + i) * 1.0;
    b.rotation.y = t * 0.08 + i;
  });
  pack.flags.forEach((f, i) => {
    f.rotation.z = Math.sin(t * 2 + i) * 0.12;
  });
  pack.folk.forEach((f) => {
    const a = t * 0.32 + f.a;
    f.mesh.position.set(Math.cos(a) * f.r, 0.12, 6 + Math.sin(a) * f.r * 0.7);
    f.mesh.rotation.y = a + Math.PI / 2;
  });
  if (pack.mill?.userData.blades) pack.mill.userData.blades.rotation.z = t * 0.7;
}
