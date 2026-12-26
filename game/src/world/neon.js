// Astral Starspire: spiraling stone-and-crystal wizard tower, rune rings, shards, beam and spell altar.

import * as THREE from 'three';
import { heightAt } from './terrain.js';
import { towerStoneTexture } from '../render/textures.js';

function stone(color, extras = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.58, metalness: 0.1, ...extras });
}

function glow(color, intensity = 1.1) {
  return new THREE.MeshStandardMaterial({
    color, emissive: color, emissiveIntensity: intensity, roughness: 0.28, metalness: 0.18,
  });
}

export function buildNeonCity() {
  const root = new THREE.Group();
  root.position.set(530, heightAt(530, 300), 300);

  const stoneMap = towerStoneTexture();
  stoneMap.repeat.set(2.2, 1.4);
  const stoneMat = new THREE.MeshStandardMaterial({
    map: stoneMap, roughness: 0.58, metalness: 0.08, emissive: 0x3a4658, emissiveIntensity: 0.38,
  });

  const plaza = new THREE.Mesh(
    new THREE.CircleGeometry(16, 28),
    new THREE.MeshStandardMaterial({ map: stoneMap, roughness: 0.78 }),
  );
  plaza.rotation.x = -Math.PI / 2;
  plaza.position.y = 0.16;
  plaza.receiveShadow = true;
  root.add(plaza);

  const dais = new THREE.Mesh(new THREE.CylinderGeometry(8.4, 10.2, 1.6, 16), stoneMat);
  dais.position.y = 0.9;
  root.add(dais);

  const drums = [];
  for (let i = 0; i < 12; i += 1) {
    const t = i / 11;
    const radius = 5.4 - t * 2.1;
    const drum = new THREE.Mesh(
      new THREE.CylinderGeometry(radius - 0.25, radius, 3.6, 12),
      stoneMat,
    );
    const twist = i * 0.42;
    drum.position.set(Math.sin(twist) * 0.85, 2.6 + i * 3.45, Math.cos(twist) * 0.85);
    drum.rotation.y = twist;
    drum.castShadow = true;
    root.add(drum);
    drums.push(drum);

    const band = new THREE.Mesh(
      new THREE.TorusGeometry(radius + 0.08, 0.09, 8, 20),
      glow(i % 2 ? 0x7ad8ff : 0xffd27a, 0.85),
    );
    band.rotation.x = Math.PI / 2;
    band.position.copy(drum.position);
    band.position.y += 1.5;
    root.add(band);

    const window = new THREE.Mesh(
      new THREE.BoxGeometry(0.7, 1.15, 0.12),
      glow(0x9ae8ff, 1.15),
    );
    window.position.set(
      drum.position.x + Math.cos(twist) * (radius + 0.08),
      drum.position.y + 0.2,
      drum.position.z - Math.sin(twist) * (radius + 0.08),
    );
    window.rotation.y = twist;
    root.add(window);
  }

  const stair = new THREE.Group();
  for (let i = 0; i < 16; i += 1) {
    const a = i * 0.66;
    const step = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.18, 0.7), stone(0xc8b89a));
    step.position.set(Math.cos(a) * 6.3, 1.7 + i * 2.5, Math.sin(a) * 6.3);
    step.rotation.y = -a;
    stair.add(step);
  }
  root.add(stair);

  const crown = new THREE.Mesh(new THREE.OctahedronGeometry(2.8, 0), glow(0xc8f4ff, 1.45));
  crown.position.y = 45.2;
  root.add(crown);
  const cap = new THREE.Mesh(new THREE.ConeGeometry(2.4, 4.2, 8), stone(0xd8c8a8, { metalness: 0.22 }));
  cap.position.y = 48.4;
  root.add(cap);

  const rings = [];
  const ringColors = [0x7ad8ff, 0xffd27a, 0xc89cff, 0x7dffd0];
  for (let i = 0; i < 4; i += 1) {
    const rune = new THREE.Mesh(
      new THREE.TorusGeometry(7.4 + i * 1.15, 0.16, 8, 36),
      glow(ringColors[i], 1.35),
    );
    rune.position.y = 12 + i * 8.2;
    rune.rotation.x = Math.PI / 2 + (i - 1.5) * 0.22;
    root.add(rune);
    rings.push(rune);
    for (let k = 0; k < 8; k += 1) {
      const tick = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 0.55), glow(ringColors[i], 1.2));
      const a = (k / 8) * Math.PI * 2;
      tick.position.set(Math.cos(a) * (7.4 + i * 1.15), 0, Math.sin(a) * (7.4 + i * 1.15));
      rune.add(tick);
    }
  }

  const shards = [];
  for (let i = 0; i < 10; i += 1) {
    const shard = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.42 + (i % 3) * 0.16, 0),
      glow(i % 2 ? 0xa8e8ff : 0xffe08a, 1.2),
    );
    root.add(shard);
    shards.push(shard);
  }

  const beam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 1.35, 34, 12, 1, true),
    new THREE.MeshBasicMaterial({
      color: 0x9ae8ff, transparent: true, opacity: 0.34, depthWrite: false, side: THREE.DoubleSide,
    }),
  );
  beam.position.y = 64;
  root.add(beam);

  for (let i = 0; i < 6; i += 1) {
    const a = (i / 6) * Math.PI * 2;
    const pylon = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.55, 4.4, 7), stoneMat);
    pylon.position.set(Math.cos(a) * 13.2, 2.3, Math.sin(a) * 13.2);
    root.add(pylon);
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.55, 0), glow(0x7ad8ff, 1.2));
    gem.position.set(Math.cos(a) * 13.2, 4.8, Math.sin(a) * 13.2);
    root.add(gem);
  }

  const altar = new THREE.Group();
  const ring = new THREE.Mesh(new THREE.TorusGeometry(2.3, 0.1, 8, 24), glow(0xffd27a, 1.1));
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.22;
  const table = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.7, 0.72, 10), stoneMat);
  table.position.y = 0.5;
  const focus = new THREE.Mesh(new THREE.OctahedronGeometry(0.48, 0), glow(0xffe08a, 1.35));
  focus.position.y = 1.28;
  const tome = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.08, 0.5), stone(0x6a3a88, { emissive: 0x3a1858, emissiveIntensity: 0.4 }));
  tome.position.set(0.7, 0.92, 0.2);
  altar.add(ring, table, focus, tome);
  altar.position.set(8.5, 0, 8.5);
  root.add(altar);

  const light = new THREE.PointLight(0x8ad8ff, 3.4, 86, 2);
  light.position.set(0, 24, 0);
  root.add(light);
  const crownLight = new THREE.PointLight(0xb8f0ff, 2.6, 40, 2);
  crownLight.position.set(0, 46, 0);
  root.add(crownLight);
  const warm = new THREE.PointLight(0xffd27a, 1.8, 20, 2);
  warm.position.set(0, 2.4, 11);
  root.add(warm);

  return { root, spire: crown, crown, rings, shards, beam, altar, light, ring: rings[0], drums };
}

export function updateNeonCity(pack, t, night) {
  pack.crown.rotation.y = t * 0.6;
  pack.rings.forEach((ring, i) => {
    ring.rotation.z = t * (0.28 + i * 0.1);
    ring.rotation.y = t * (i % 2 ? -0.18 : 0.22);
  });
  pack.shards.forEach((shard, i) => {
    const a = t * 0.42 + i * 0.63;
    const radius = 8.4 + (i % 4) * 1.1;
    shard.position.set(Math.cos(a) * radius, 9 + i * 3.1 + Math.sin(t * 1.5 + i) * 0.7, Math.sin(a) * radius);
    shard.rotation.y = t + i;
    shard.rotation.x = t * 0.7;
  });
  pack.beam.material.opacity = 0.2 + night * 0.28;
  pack.light.intensity = 2.1 + night * 2.8;
}
