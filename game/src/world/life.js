// Living dressing: bright clouds, circling birds, harbor boats and townsfolk.

import * as THREE from 'three';
import { heightAt, SEA } from './terrain.js';

function puff(scale) {
  const g = new THREE.Group();
  const mat = new THREE.MeshBasicMaterial({ color: 0xfff6ea, transparent: true, opacity: 0.82, depthWrite: false });
  for (const [x, y, z, s] of [[0, 0, 0, 1], [1.15, 0.12, 0.18, 0.78], [-1.05, 0.08, -0.12, 0.72], [0.15, 0.42, -0.28, 0.58]]) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(2.4 * s, 10, 8), mat);
    m.position.set(x * 2.3, y * 2.1, z * 2.3);
    g.add(m);
  }
  g.scale.setScalar(scale);
  return g;
}

export function createLife() {
  const root = new THREE.Group();
  const clouds = [];
  for (let i = 0; i < 16; i += 1) {
    const c = puff(1.6 + (i % 4) * 0.4);
    c.position.set(30 + (i * 53) % 580, 46 + (i % 5) * 5, 24 + (i * 79) % 580);
    root.add(c);
    clouds.push(c);
  }
  const birds = [];
  const birdMat = new THREE.MeshBasicMaterial({ color: 0x6a5344 });
  const wingMat = new THREE.MeshBasicMaterial({ color: 0x8a6a52, side: THREE.DoubleSide });
  const tipMat = new THREE.MeshBasicMaterial({ color: 0xc4a07a, side: THREE.DoubleSide });
  for (let i = 0; i < 11; i += 1) {
    const b = new THREE.Group();
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), birdMat);
    body.scale.set(1.7, 0.7, 0.8);
    const wing = new THREE.Group();
    for (const side of [-1, 1]) {
      const vane = new THREE.Mesh(new THREE.CircleGeometry(0.42, 8), wingMat);
      vane.scale.set(1.15, 0.38, 1);
      vane.position.set(side * 0.48, 0.02, 0);
      vane.rotation.x = -Math.PI / 2;
      vane.rotation.z = side * 0.35;
      const tip = new THREE.Mesh(new THREE.CircleGeometry(0.18, 7), tipMat);
      tip.scale.set(1.1, 0.32, 1);
      tip.position.set(side * 0.86, 0.03, -0.02);
      tip.rotation.x = -Math.PI / 2;
      wing.add(vane, tip);
    }
    b.add(body, wing);
    b.scale.setScalar(1.15);
    root.add(b);
    birds.push({ mesh: b, wing, phase: i * 0.62, radius: 28 + (i % 4) * 6 });
  }
  const boats = [];
  for (const [x, z, yaw] of [[154, 524, 0.4], [142, 532, -0.3], [188, 528, 1.1], [176, 536, 0.2]]) {
    const boat = new THREE.Group();
    const hull = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.75, 1.7), new THREE.MeshStandardMaterial({ color: 0xd45a32, roughness: 0.55 }));
    hull.position.y = 0.22;
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.05, 1.25), new THREE.MeshStandardMaterial({ color: 0xf4e6c4 }));
    cabin.position.set(-0.35, 1.0, 0);
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 3.4, 6), new THREE.MeshStandardMaterial({ color: 0xefe6d2 }));
    mast.position.set(0.5, 2.2, 0);
    boat.add(hull, cabin, mast);
    boat.position.set(x, SEA + 0.15, z);
    boat.rotation.y = yaw;
    boat.traverse((o) => { if (o.isMesh) o.castShadow = true; });
    root.add(boat);
    boats.push(boat);
  }
  const folk = [];
  const colors = [0xc45a78, 0x3a7a58, 0xb07a32, 0x4a6aaa, 0xc4783a];
  for (let i = 0; i < 5; i += 1) {
    const p = new THREE.Group();
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.26, 0.55, 3, 8), new THREE.MeshStandardMaterial({ color: colors[i] }));
    body.position.y = 0.78;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), new THREE.MeshStandardMaterial({ color: 0xf0c49a }));
    head.position.y = 1.38;
    p.add(body, head);
    p.traverse((o) => { if (o.isMesh) o.castShadow = true; });
    root.add(p);
    folk.push({ mesh: p, a: i * 1.25, r: 6.5 + i * 0.8 });
  }
  return { root, clouds, birds, boats, folk };
}

export function updateLife(life, t, night, hero) {
  for (let i = 0; i < life.clouds.length; i += 1) {
    const c = life.clouds[i];
    c.position.x += 0.014 + (i % 3) * 0.004;
    if (c.position.x > 640) c.position.x = 10;
    c.visible = night < 0.72;
  }
  for (const b of life.birds) {
    const a = t * 0.38 + b.phase;
    b.mesh.position.set(hero.x + Math.cos(a) * b.radius, hero.y + 18 + Math.sin(a * 1.6) * 1.6, hero.z + Math.sin(a) * (b.radius * 0.8));
    b.mesh.rotation.y = -a + Math.PI / 2;
    b.wing.rotation.z = Math.sin(t * 9 + b.phase) * 0.42;
    b.mesh.scale.setScalar(1.15);
    b.mesh.visible = night < 0.55;
  }
  for (let i = 0; i < life.boats.length; i += 1) {
    life.boats[i].position.y = SEA + 0.1 + Math.sin(t * 1.3 + i) * 0.1;
    life.boats[i].rotation.z = Math.sin(t * 1.1 + i) * 0.05;
  }
  for (const f of life.folk) {
    const a = t * 0.28 + f.a;
    const x = 168 + Math.cos(a) * f.r;
    const z = 462 + Math.sin(a) * f.r * 0.65;
    f.mesh.position.set(x, heightAt(x, z), z);
    f.mesh.rotation.y = a + Math.PI / 2;
    f.mesh.visible = night < 0.7;
  }
}
