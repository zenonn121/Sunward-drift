// Sky-palace boss arena: golden dome, pillars, braziers and a crystal cage.

import * as THREE from 'three';
import { heightAt } from './terrain.js';

function mat(color, extras = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.48, metalness: 0.2, ...extras });
}

export function buildPalace() {
  const root = new THREE.Group();
  root.position.set(400, heightAt(400, 530), 530);
  const floor = new THREE.Mesh(new THREE.CylinderGeometry(22, 23, 0.55, 28), mat(0xd8c48a));
  floor.position.y = 0.22;
  floor.receiveShadow = true;
  root.add(floor);
  const inlay = new THREE.Mesh(new THREE.TorusGeometry(8, 0.18, 8, 28), mat(0xf0d27a, { emissive: 0xc4922a, emissiveIntensity: 0.35 }));
  inlay.rotation.x = Math.PI / 2;
  inlay.position.y = 0.52;
  root.add(inlay);

  const hall = new THREE.Mesh(new THREE.CylinderGeometry(8.4, 8.8, 9, 16), mat(0xe8d7a8));
  hall.position.set(0, 4.6, 16);
  root.add(hall);
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(8.8, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2),
    mat(0xf0d27a, { emissive: 0xc4922a, emissiveIntensity: 0.38, metalness: 0.5 }),
  );
  dome.position.set(0, 9.1, 16);
  root.add(dome);
  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.55, 10, 8), mat(0xffe08a, { emissive: 0xffc44a, emissiveIntensity: 0.8 }));
  finial.position.set(0, 18.2, 16);
  root.add(finial);

  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2;
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.74, 7.6, 8), mat(0xf4ead0));
    pillar.position.set(Math.cos(a) * 15.5, 3.9, Math.sin(a) * 15.5);
    pillar.castShadow = true;
    root.add(pillar);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.35, 1.5), mat(0xe8d7a2));
    cap.position.set(Math.cos(a) * 15.5, 7.85, Math.sin(a) * 15.5);
    root.add(cap);
    const brazier = new THREE.Mesh(
      new THREE.SphereGeometry(0.42, 8, 6),
      mat(0xff8a32, { emissive: 0xff5a12, emissiveIntensity: 1.25 }),
    );
    brazier.position.set(Math.cos(a) * 15.5, 8.3, Math.sin(a) * 15.5);
    root.add(brazier);
  }

  const cage = new THREE.Mesh(
    new THREE.CylinderGeometry(1.7, 1.7, 3.6, 14, 1, true),
    mat(0x7ad8ff, { emissive: 0x3ab0e0, emissiveIntensity: 0.85, transparent: true, opacity: 0.5 }),
  );
  cage.position.set(8.2, 2.0, -2);
  root.add(cage);
  const cageGlow = new THREE.PointLight(0x7ad8ff, 1.8, 14, 2);
  cageGlow.position.set(8.2, 2.4, -2);
  root.add(cageGlow);
  const captive = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.26, 0.55, 3, 8), mat(0xc45a78));
  body.position.y = 0.8;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), mat(0xf0c49a));
  head.position.y = 1.4;
  captive.add(body, head);
  captive.position.set(8.2, 0.25, -2);
  root.add(captive);
  return { root, cage, captive, dome };
}

export function updatePalace(pack, t, freed) {
  pack.cage.material.emissiveIntensity = freed ? 0.15 : 0.6 + Math.sin(t * 3) * 0.22;
  pack.cage.visible = !freed;
  pack.captive.visible = true;
  pack.dome.rotation.y = t * 0.05;
}
