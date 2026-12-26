// Solaria Capital: cobbled plaza, timber houses, market, bunting, fountain, balloons and townsfolk.

import * as THREE from 'three';
import { heightAt } from './terrain.js';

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
  add(g, new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(wall)), 0, h / 2, 0);
  const beam = mat(0x5a3420);
  add(g, new THREE.Mesh(new THREE.BoxGeometry(0.16, h, 0.16), beam), -w * 0.46, h / 2, d / 2 + 0.02);
  add(g, new THREE.Mesh(new THREE.BoxGeometry(0.16, h, 0.16), beam), w * 0.46, h / 2, d / 2 + 0.02);
  add(g, new THREE.Mesh(new THREE.BoxGeometry(w, 0.14, 0.14), beam), 0, h * 0.52, d / 2 + 0.02);
  const left = new THREE.Mesh(new THREE.BoxGeometry(w * 0.64, 0.24, d + 0.55), mat(roof));
  left.rotation.z = 0.58;
  left.position.set(-w * 0.22, h + 0.55, 0);
  const right = left.clone();
  right.rotation.z = -0.58;
  right.position.x = w * 0.22;
  g.add(left, right);
  add(g, new THREE.Mesh(new THREE.BoxGeometry(1.15, 2.15, 0.1), mat(0x5a3420)), 0, 1.1, d / 2 + 0.05);
  add(g, new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.95, 0.08), mat(0x8ed4f0, { emissive: 0x3a88aa, emissiveIntensity: 0.18 })), -w * 0.28, h * 0.58, d / 2 + 0.05);
  add(g, new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.95, 0.08), mat(0x8ed4f0, { emissive: 0x3a88aa, emissiveIntensity: 0.18 })), w * 0.28, h * 0.58, d / 2 + 0.05);
  add(g, new THREE.Mesh(new THREE.BoxGeometry(0.7, 1.5, 0.7), mat(0x6a4030)), w * 0.28, h + 1.35, -d * 0.12);
  return g;
}

function stall(color) {
  const g = new THREE.Group();
  add(g, new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.15, 2.3), mat(0x8a5a32)), 0, 0.58, 0);
  for (let i = 0; i < 5; i += 1) {
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.12, 2.6), mat(i % 2 ? 0xfff4dc : color));
    stripe.position.set(-1.36 + i * 0.68, 2.2, 0);
    g.add(stripe);
  }
  add(g, new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.15, 6), mat(0xefe6d2)), -1.55, 1.12, 1.05);
  add(g, new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.15, 6), mat(0xefe6d2)), 1.55, 1.12, 1.05);
  add(g, new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.35, 0.7), mat(0xf0c43a)), -0.7, 1.3, 0.2);
  add(g, new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.4, 0.55), mat(0xe85a4a)), 0.6, 1.32, -0.15);
  return g;
}

function person(color) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.26, 0.52, 3, 8), mat(color));
  body.position.y = 0.74;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.21, 10, 8), mat(0xf0c49a));
  head.position.y = 1.32;
  const hat = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.3, 0.08, 10), mat(0xf0d27a));
  hat.position.y = 1.5;
  g.add(body, head, hat);
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  return g;
}

function windmill() {
  const g = new THREE.Group();
  add(g, new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.6, 12, 10), mat(0xf3ead6)), 0, 6, 0);
  add(g, new THREE.Mesh(new THREE.ConeGeometry(3.2, 3.1, 8), mat(0xb43a2c)), 0, 13.4, 0);
  const blades = new THREE.Group();
  blades.position.set(0, 11.2, 2.4);
  for (let i = 0; i < 4; i += 1) {
    const arm = new THREE.Group();
    arm.rotation.z = (i * Math.PI) / 2;
    const spar = new THREE.Mesh(new THREE.BoxGeometry(0.16, 8.2, 0.16), mat(0x6a4a30));
    spar.position.y = 4.2;
    const cloth = new THREE.Mesh(new THREE.BoxGeometry(1.5, 6.4, 0.06), mat(0xf6efe0, { emissive: 0x6a5840, emissiveIntensity: 0.18 }));
    cloth.position.set(0.7, 4.4, 0.04);
    arm.add(spar, cloth);
    blades.add(arm);
  }
  g.add(blades);
  g.userData.blades = blades;
  return g;
}

export function buildCapital() {
  const root = new THREE.Group();
  const y = heightAt(168, 468);
  root.position.set(168, y, 468);

  const plaza = new THREE.Mesh(new THREE.CylinderGeometry(24, 24.4, 0.32, 32), mat(0xc4a878));
  plaza.position.y = 0.14;
  plaza.receiveShadow = true;
  root.add(plaza);
  const cobblePts = [];
  for (let ring = 0; ring < 4; ring += 1) {
    const stones = 10 + ring * 6;
    for (let i = 0; i < stones; i += 1) {
      const a = (i / stones) * Math.PI * 2 + ring * 0.2;
      cobblePts.push({ x: Math.cos(a) * (4.2 + ring * 4.4), z: Math.sin(a) * (4.2 + ring * 4.4), yaw: a, ring });
    }
  }
  const cobbles = new THREE.InstancedMesh(
    new THREE.BoxGeometry(1.15, 0.08, 0.78),
    mat(0xc4a878),
    cobblePts.length,
  );
  const dummy = new THREE.Object3D();
  cobblePts.forEach((p, i) => {
    dummy.position.set(p.x, 0.32, p.z);
    dummy.rotation.y = p.yaw;
    dummy.updateMatrix();
    cobbles.setMatrixAt(i, dummy.matrix);
  });
  cobbles.receiveShadow = true;
  cobbles.instanceMatrix.needsUpdate = true;
  root.add(cobbles);

  const fountain = new THREE.Group();
  add(fountain, new THREE.Mesh(new THREE.CylinderGeometry(3.6, 4.1, 0.75, 18), mat(0xe0cc9a)), 0, 0.42, 0);
  const water = new THREE.Mesh(
    new THREE.CylinderGeometry(2.8, 2.8, 0.2, 18),
    mat(0x4ec4e0, { emissive: 0x2aa0c8, emissiveIntensity: 0.7, transparent: true, opacity: 0.88 }),
  );
  water.position.y = 0.82;
  fountain.add(water);
  add(fountain, new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.46, 2.6, 10), mat(0xf0e0b0)), 0, 1.9, 0);
  const spray = new THREE.Mesh(
    new THREE.SphereGeometry(0.62, 12, 10),
    mat(0xb8f0ff, { emissive: 0x7ad8ff, emissiveIntensity: 0.85, transparent: true, opacity: 0.75 }),
  );
  spray.position.y = 3.35;
  fountain.add(spray);
  const glow = new THREE.PointLight(0x7ad8ff, 1.6, 16, 2);
  glow.position.y = 2.4;
  fountain.add(glow);
  root.add(fountain);

  const walls = [0xf0d2a0, 0xe8b48a, 0xdce8c8, 0xf2c8c0, 0xd8c8f0, 0xf4e0b0, 0xc8e0f0, 0xf0c8a8];
  const roofs = [0xb43a32, 0x3a6a8a, 0x8a3a4a, 0x3a7a58, 0xc46a2a, 0x6a3a8a];
  const spots = [
    [-24, -8], [-26, 4], [26, -6], [24, 8],
    [-22, -2], [22, -1], [-20, 10], [20, 11],
    [-12, 18], [-3, 20], [8, 19], [16, 16],
    [-26, 6], [26, 5],
  ];
  spots.forEach(([x, z], i) => {
    const h = house(walls[i % walls.length], roofs[i % roofs.length], 6.6, 5.8, 4.8 + (i % 3) * 0.45);
    h.position.set(x, 0, z);
    h.rotation.y = Math.atan2(-x, -z);
    root.add(h);
  });

  [[-7, 8, 0xe85a4a], [7, 8, 0x3a8ad0], [-11, -3, 0xf0c43a], [11, -3, 0x5aba6a], [0, 11, 0xd46ad0], [-4, -10, 0xff8a3a]].forEach(([x, z, c]) => {
    const s = stall(c);
    s.position.set(x, 0, z);
    s.rotation.y = Math.atan2(-x, -z);
    root.add(s);
  });

  const flags = [];
  for (let i = 0; i < 18; i += 1) {
    const a = (i / 18) * Math.PI * 2;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 6.2, 6), mat(0xefe6d2));
    pole.position.set(Math.cos(a) * 13.5, 3.1, Math.sin(a) * 13.5);
    root.add(pole);
    const flag = new THREE.Mesh(
      new THREE.BoxGeometry(0.85, 0.48, 0.04),
      mat([0xff5a4a, 0xffd24a, 0x4ad0ff, 0xff8ad0, 0x7dff8a][i % 5]),
    );
    flag.position.set(Math.cos(a) * 13.5, 5.7, Math.sin(a) * 13.5);
    root.add(flag);
    flags.push(flag);
  }

  const balloons = [];
  for (let i = 0; i < 5; i += 1) {
    const b = new THREE.Group();
    const bag = new THREE.Mesh(
      new THREE.SphereGeometry(2.5, 14, 12),
      mat([0xff6a4a, 0xffd24a, 0x4ab0ff, 0xff8ad0, 0x7dff9a][i], { roughness: 0.42 }),
    );
    bag.scale.y = 1.22;
    const stripe = new THREE.Mesh(new THREE.TorusGeometry(2.15, 0.12, 6, 16), mat(0xfff4dc));
    stripe.rotation.x = Math.PI / 2;
    const basket = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.75, 1.2), mat(0x8a5a32));
    basket.position.y = -3.3;
    b.add(bag, stripe, basket);
    b.position.set(-22 + i * 11, 16 + (i % 3) * 1.8, 8 + (i % 2) * 10);
    root.add(b);
    balloons.push(b);
  }

  const folk = [];
  const colors = [0xc45a78, 0x3a7a58, 0xb07a32, 0x4a6aaa, 0xc4783a, 0x6a58c8, 0xd4783a, 0x2a8a8a];
  for (let i = 0; i < 14; i += 1) {
    const p = person(colors[i % colors.length]);
    root.add(p);
    folk.push({ mesh: p, a: i * 0.45, r: 6.4 + (i % 5) * 1.5 });
  }

  const arch = new THREE.Group();
  add(arch, new THREE.Mesh(new THREE.BoxGeometry(1.5, 9.2, 1.5), mat(0xe8d7a2)), -5, 4.6, 0);
  add(arch, new THREE.Mesh(new THREE.BoxGeometry(1.5, 9.2, 1.5), mat(0xe8d7a2)), 5, 4.6, 0);
  add(arch, new THREE.Mesh(new THREE.BoxGeometry(12.2, 1.3, 1.7), mat(0xd4b46a)), 0, 9.4, 0);
  add(arch, new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.7, 0.4), mat(0xffd24a, { emissive: 0xc4922a, emissiveIntensity: 0.35 })), 0, 10.3, 0.4);
  arch.position.set(0, 0, 26);
  root.add(arch);

  const mill = windmill();
  mill.position.set(-18, 0, 28);
  root.add(mill);

  return { root, fountain, spray, flags, balloons, folk, water, mill };
}

export function updateCapital(pack, t) {
  pack.spray.position.y = 3.35 + Math.sin(t * 4) * 0.14;
  pack.balloons.forEach((b, i) => {
    b.position.y = 16 + (i % 3) * 1.8 + Math.sin(t * 0.6 + i) * 1.1;
    b.rotation.y = t * 0.08 + i;
  });
  pack.flags.forEach((f, i) => {
    f.rotation.y = Math.sin(t * 2 + i) * 0.28;
  });
  pack.folk.forEach((f) => {
    const a = t * 0.32 + f.a;
    f.mesh.position.set(Math.cos(a) * f.r, 0.08, Math.sin(a) * f.r * 0.82);
    f.mesh.rotation.y = a + Math.PI / 2;
  });
  if (pack.mill?.userData.blades) pack.mill.userData.blades.rotation.z = t * 0.7;
}
