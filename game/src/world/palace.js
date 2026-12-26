// Sunken Sun-Vault: torchlit stone dungeon, floor runes, treasure chests and a relic chamber.

import * as THREE from 'three';
import { heightAt } from './terrain.js';
import { dungeonWallTexture, palaceTileTexture } from '../render/textures.js';

function mat(color, extras = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.64, metalness: 0.08, ...extras });
}

function torchAt(root, x, y, z) {
  const torch = new THREE.Group();
  const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 0.55), mat(0x3a2a1c));
  bracket.position.z = 0.2;
  const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 1.15, 6), mat(0x3a2418));
  stick.position.y = 0.45;
  const flame = new THREE.Mesh(
    new THREE.ConeGeometry(0.22, 0.55, 7),
    mat(0xffc060, { emissive: 0xff7a18, emissiveIntensity: 1.6 }),
  );
  flame.position.y = 1.15;
  const core = new THREE.Mesh(
    new THREE.SphereGeometry(0.12, 8, 6),
    new THREE.MeshBasicMaterial({ color: 0xfff1a0 }),
  );
  core.position.y = 1.05;
  torch.add(bracket, stick, flame, core);
  torch.position.set(x, y, z);
  root.add(torch);
  const glow = new THREE.PointLight(0xffa040, 1.7, 14, 2);
  glow.position.set(x, y + 1.3, z);
  root.add(glow);
  return flame;
}

export function buildPalace() {
  const root = new THREE.Group();
  root.position.set(400, heightAt(400, 530), 530);

  const floorMap = palaceTileTexture();
  floorMap.repeat.set(6, 6);
  const wallMap = dungeonWallTexture();
  wallMap.repeat.set(3, 1.4);
  const wallMat = new THREE.MeshStandardMaterial({ map: wallMap, roughness: 0.78, metalness: 0.04 });

  const terrace = new THREE.Mesh(new THREE.BoxGeometry(34, 1.1, 36), wallMat);
  terrace.position.set(0, -0.7, 1);
  terrace.receiveShadow = true;
  root.add(terrace);

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(26, 28),
    new THREE.MeshStandardMaterial({ map: floorMap, roughness: 0.82 }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = 0.18;
  floor.receiveShadow = true;
  root.add(floor);

  const rune = new THREE.Mesh(
    new THREE.RingGeometry(4.4, 5.6, 32),
    new THREE.MeshBasicMaterial({ color: 0xffd27a, transparent: true, opacity: 0.78, side: THREE.DoubleSide }),
  );
  rune.rotation.x = -Math.PI / 2;
  rune.position.y = 0.24;
  root.add(rune);
  const runeInner = new THREE.Mesh(
    new THREE.RingGeometry(2.1, 2.7, 24),
    new THREE.MeshBasicMaterial({ color: 0x7ad8ff, transparent: true, opacity: 0.7, side: THREE.DoubleSide }),
  );
  runeInner.rotation.x = -Math.PI / 2;
  runeInner.position.y = 0.25;
  root.add(runeInner);
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2;
    const mark = new THREE.Mesh(
      new THREE.BoxGeometry(0.28, 0.04, 1.1),
      new THREE.MeshBasicMaterial({ color: 0xffe08a }),
    );
    mark.position.set(Math.cos(a) * 3.5, 0.26, Math.sin(a) * 3.5);
    mark.rotation.y = -a;
    root.add(mark);
  }

  const back = new THREE.Mesh(new THREE.BoxGeometry(26, 10.5, 1.6), wallMat);
  back.position.set(0, 5.1, 14.2);
  root.add(back);
  const arch = new THREE.Mesh(new THREE.TorusGeometry(3.6, 0.38, 8, 18, Math.PI), mat(0xc4a46a, { metalness: 0.28 }));
  arch.position.set(0, 5.4, 13.3);
  root.add(arch);
  const chamber = new THREE.Mesh(new THREE.BoxGeometry(8.4, 6.2, 4.2), wallMat);
  chamber.position.set(0, 3.2, 16.4);
  root.add(chamber);

  for (const z of [8.8, 12.2]) {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(25, 0.4, 0.5), mat(0x3a2a1c));
    beam.position.set(0, 10.4, z);
    root.add(beam);
  }

  const flames = [];
  for (const side of [-1, 1]) {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(1.5, 9.4, 26), wallMat);
    wall.position.set(side * 13.2, 4.6, 1.2);
    root.add(wall);
    for (let i = 0; i < 4; i += 1) {
      const flame = torchAt(root, side * 12.1, 2.4, -6 + i * 5.4);
      flames.push(flame);
      if (i % 2 === 1) {
        const last = root.children[root.children.length - 1];
        if (last?.isLight) root.remove(last);
      }
    }
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.85, 8.6, 8), wallMat);
    pillar.position.set(side * 8.4, 4.3, 12.2);
    root.add(pillar);
  }

  const gateL = new THREE.Mesh(new THREE.BoxGeometry(1.6, 8.2, 1.6), wallMat);
  gateL.position.set(-8.6, 4.1, -12.4);
  const gateR = gateL.clone();
  gateR.position.x = 8.6;
  const lintel = new THREE.Mesh(new THREE.BoxGeometry(18.8, 1.3, 1.8), wallMat);
  lintel.position.set(0, 8.4, -12.4);
  root.add(gateL, gateR, lintel);
  const entryArch = new THREE.Mesh(new THREE.TorusGeometry(4.4, 0.32, 8, 16, Math.PI), mat(0xc4a46a, { metalness: 0.25 }));
  entryArch.position.set(0, 5.6, -12.2);
  root.add(entryArch);

  for (let i = 0; i < 4; i += 1) {
    const step = new THREE.Mesh(new THREE.BoxGeometry(10, 0.28, 1.1), wallMat);
    step.position.set(0, 0.12 + i * 0.08, -14.2 - i * 1.05);
    root.add(step);
  }

  const chests = [];
  for (const [x, z] of [[-8.2, 8.4], [8.2, 8.4], [-8.4, -1.5], [8.6, -1.2]]) {
    const chest = new THREE.Group();
    const box = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.82, 0.95), mat(0x8a5a28));
    box.position.y = 0.46;
    const lid = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.24, 1.0), mat(0xc4a46a, { metalness: 0.32 }));
    lid.position.y = 0.98;
    const band = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.1, 0.18), mat(0xf0d27a, { metalness: 0.4 }));
    band.position.y = 0.7;
    chest.add(box, lid, band);
    chest.position.set(x, 0.2, z);
    root.add(chest);
    chests.push({ mesh: chest, x: 400 + x, z: 530 + z, opened: false });
  }

  const cage = new THREE.Mesh(
    new THREE.CylinderGeometry(1.55, 1.55, 3.4, 12, 1, true),
    mat(0x7ad8ff, { emissive: 0x3ab0e0, emissiveIntensity: 0.9, transparent: true, opacity: 0.42 }),
  );
  cage.position.set(-7.4, 1.95, 11.2);
  root.add(cage);
  const captive = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.26, 0.55, 3, 8), mat(0xc45a78));
  body.position.y = 0.8;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), mat(0xf0c49a));
  head.position.y = 1.4;
  captive.add(body, head);
  captive.position.set(-7.4, 0.25, 11.2);
  root.add(captive);

  const altar = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.8, 0.7, 10), mat(0x8a7460));
  altar.position.set(0, 0.5, 12.4);
  root.add(altar);
  const relic = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.78, 0),
    mat(0xffe08a, { emissive: 0xffc44a, emissiveIntensity: 1.25 }),
  );
  relic.position.set(0, 1.7, 12.4);
  root.add(relic);
  const relicLight = new THREE.PointLight(0xffd27a, 2.2, 16, 2);
  relicLight.position.set(0, 2.6, 12.4);
  root.add(relicLight);

  return { root, cage, captive, dome: relic, rune, chests, flames };
}

export function updatePalace(pack, t, freed) {
  pack.cage.material.emissiveIntensity = freed ? 0.15 : 0.55 + Math.sin(t * 3) * 0.2;
  pack.cage.visible = !freed;
  pack.captive.visible = true;
  pack.rune.rotation.z = t * 0.15;
  pack.dome.rotation.y = t * 0.8;
  pack.dome.position.y = 1.7 + Math.sin(t * 1.6) * 0.15;
  pack.flames?.forEach((flame, i) => {
    flame.scale.y = 0.85 + Math.sin(t * 9 + i) * 0.18;
  });
}
