// Kurogane night district: neon towers, central spire, light bridges and aurora ribbons.

import * as THREE from 'three';
import { heightAt } from './terrain.js';

function glow(color, intensity = 0.8) {
  return new THREE.MeshStandardMaterial({
    color, emissive: color, emissiveIntensity: intensity, roughness: 0.32, metalness: 0.28,
  });
}

export function buildNeonCity() {
  const root = new THREE.Group();
  const y = heightAt(530, 300);
  root.position.set(530, y, 300);
  const palette = [0x3ad0ff, 0xff4ad0, 0x7a6aff, 0x4dffb0, 0xffc44a, 0xff6a8a];
  const windowGeo = new THREE.BoxGeometry(0.42, 0.55, 0.08);
  const windows = [];
  for (let i = 0; i < 36; i += 1) {
    const a = (i / 36) * Math.PI * 2;
    const r = 9 + (i % 6) * 3.8;
    const h = 14 + (i % 8) * 3.6;
    const w = 2.6 + (i % 3) * 0.55;
    const tower = new THREE.Mesh(new THREE.BoxGeometry(w, h, w), new THREE.MeshStandardMaterial({
      color: 0x3a4c68, roughness: 0.34, metalness: 0.42, emissive: 0x142033, emissiveIntensity: 0.35,
    }));
    tower.position.set(Math.cos(a) * r, h / 2, Math.sin(a) * r);
    tower.castShadow = false;
    root.add(tower);
    const edge = new THREE.Mesh(new THREE.BoxGeometry(0.1, h, w + 0.16), glow(palette[i % palette.length], 1.35));
    edge.position.copy(tower.position);
    edge.position.x += Math.cos(a) * (w * 0.52);
    root.add(edge);
    const rows = Math.max(3, Math.floor(h / 2.4));
    for (let row = 0; row < rows; row += 1) {
      for (let col = -1; col <= 1; col += 1) {
        windows.push({
          x: tower.position.x + Math.sin(a) * col * 0.7,
          y: 2.2 + row * 2.2,
          z: tower.position.z + Math.cos(a) * (w * 0.52),
          yaw: a,
          color: palette[(i + row + col + 8) % palette.length],
        });
      }
    }
  }
  const winMesh = new THREE.InstancedMesh(
    windowGeo,
    new THREE.MeshBasicMaterial({ color: 0xffffff }),
    windows.length,
  );
  const dummy = new THREE.Object3D();
  const tint = new THREE.Color();
  windows.forEach((w, i) => {
    dummy.position.set(w.x, w.y, w.z);
    dummy.rotation.y = w.yaw;
    dummy.updateMatrix();
    winMesh.setMatrixAt(i, dummy.matrix);
    tint.set(w.color);
    winMesh.setColorAt(i, tint);
  });
  winMesh.instanceMatrix.needsUpdate = true;
  if (winMesh.instanceColor) winMesh.instanceColor.needsUpdate = true;
  root.add(winMesh);

  const spire = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 3.1, 52, 12), glow(0x7af0ff, 1.35));
  spire.position.y = 26;
  root.add(spire);
  const crown = new THREE.Mesh(new THREE.OctahedronGeometry(3.1, 0), glow(0xff6ad8, 1.6));
  crown.position.y = 54;
  root.add(crown);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(4.4, 0.18, 8, 24), glow(0x7af0ff, 1.2));
  ring.position.y = 48;
  ring.rotation.x = Math.PI / 2;
  root.add(ring);

  const bridges = [];
  for (let i = 0; i < 6; i += 1) {
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(18, 0.32, 1.6), glow(0x6ad8ff, 1.05));
    bridge.position.set(Math.cos(i * 1.05) * 10, 10 + i * 2.4, Math.sin(i * 1.05) * 10);
    bridge.rotation.y = i * 0.55;
    root.add(bridge);
    bridges.push(bridge);
  }
  const pad = new THREE.Mesh(new THREE.CylinderGeometry(6, 6, 0.35, 18), glow(0x3a88aa, 0.7));
  pad.position.set(0, 0.22, 18);
  root.add(pad);

  const aurora = [];
  for (let i = 0; i < 4; i += 1) {
    const ribbon = new THREE.Mesh(
      new THREE.PlaneGeometry(90, 10),
      new THREE.MeshBasicMaterial({
        color: [0x4dffb0, 0x6a8aff, 0xff6ad8, 0x7af0ff][i],
        transparent: true, opacity: 0.28, depthWrite: false, side: THREE.DoubleSide,
      }),
    );
    ribbon.position.set(0, 48 + i * 5, -8);
    ribbon.rotation.x = -0.08;
    root.add(ribbon);
    aurora.push(ribbon);
  }
  const light = new THREE.PointLight(0x7ad8ff, 3.4, 90, 2);
  light.position.set(0, 28, 0);
  root.add(light);
  const pink = new THREE.PointLight(0xff6ad8, 2.2, 70, 2);
  pink.position.set(12, 18, -8);
  root.add(pink);
  return { root, spire, crown, bridges, aurora, light, ring };
}

export function updateNeonCity(pack, t, night) {
  pack.crown.rotation.y = t * 0.7;
  pack.ring.rotation.z = t * 0.4;
  pack.light.intensity = 1.6 + night * 3.2;
  pack.aurora.forEach((r, i) => {
    r.rotation.z = Math.sin(t * 0.35 + i) * 0.16;
    r.material.opacity = 0.1 + night * 0.28;
  });
}
