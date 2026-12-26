// Sunvault Wyrm boss: phases, vault flare, fireballs and a top health bar state.

import * as THREE from 'three';
import { heightAt } from '../world/terrain.js';
import { dragonMesh } from './vehicles.js';

export function createBoss() {
  const group = dragonMesh(0xe24a32, 0x8a2418);
  group.scale.setScalar(2.05);
  group.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  const y = heightAt(400, 536) + 3.2;
  group.position.set(400, y, 536);
  const wingL = group.userData.wings[0];
  const wingR = group.userData.wings[1];
  return {
    group, wingL, wingR,
    x: 400, z: 536, y,
    hp: 220, max: 220, phase: 1, phaseName: 'FLAME SWEEP',
    cool: 1.2, active: false, dead: false, yaw: Math.PI,
    shots: [],
  };
}

export function dressBossShot(boss, scene) {
  boss.active = true;
  boss.dead = false;
  boss.hp = 148;
  boss.phaseName = 'VAULT FLARE';
  boss.group.visible = true;
  boss.group.scale.setScalar(1.9);
  if (boss.wingL) boss.wingL.rotation.z = 0.62;
  if (boss.wingR) boss.wingR.rotation.z = -0.62;
  boss.yaw = Math.PI;
  boss.group.position.set(boss.x, boss.y, boss.z);
  boss.group.rotation.y = boss.yaw;
  const mouthX = boss.x + Math.sin(boss.yaw) * 7.4;
  const mouthZ = boss.z + Math.cos(boss.yaw) * 7.4;
  for (let i = 0; i < 12; i += 1) {
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.22 + (i % 3) * 0.1, 8, 6),
      new THREE.MeshBasicMaterial({ color: [0xfff1a0, 0xffb040, 0xff6a22, 0xff3a18][i % 4] }),
    );
    const dist = 1.4 + i * 0.42;
    mesh.position.set(
      mouthX + Math.sin(boss.yaw) * dist + Math.sin(i * 1.9) * 1.05,
      boss.y + 0.15 - (i % 4) * 0.12,
      mouthZ + Math.cos(boss.yaw) * dist + Math.cos(i * 1.2) * 0.7,
    );
    scene.add(mesh);
    boss.shots.push({ mesh, x: mesh.position.x, y: mesh.position.y, z: mesh.position.z, yaw: boss.yaw, life: 99 });
  }
}

export function updateBoss(boss, hero, combat, scene, dt, t, camera) {
  if (boss.dead) {
    boss.group.visible = false;
    return;
  }
  const dist = Math.hypot(hero.x - boss.x, hero.z - boss.z);
  if (dist < 28) boss.active = true;
  if (!boss.active) {
    boss.group.visible = false;
    return;
  }
  boss.group.visible = true;
  boss.phase = boss.hp > 140 ? 1 : boss.hp > 70 ? 2 : 3;
  boss.phaseName = boss.phase === 1 ? 'VAULT FLARE' : boss.phase === 2 ? 'RUNE RAIN' : 'COIL DIVE';
  boss.yaw = Math.atan2(hero.x - boss.x, hero.z - boss.z);
  boss.group.position.set(boss.x, boss.y + Math.sin(t * 1.4) * 0.4, boss.z);
  boss.group.rotation.y = boss.yaw;
  if (boss.wingL) boss.wingL.rotation.z = Math.sin(t * 6) * 0.38;
  if (boss.wingR) boss.wingR.rotation.z = -Math.sin(t * 6) * 0.38;
  boss.cool -= dt;
  if (boss.cool <= 0) {
    boss.cool = boss.phase === 3 ? 0.7 : 1.15;
    const n = boss.phase === 1 ? 5 : boss.phase === 2 ? 8 : 3;
    for (let i = 0; i < n; i += 1) {
      const spread = (i - (n - 1) / 2) * 0.16;
      const mesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.22 + (i % 3) * 0.1, 8, 6),
        new THREE.MeshBasicMaterial({ color: [0xfff1a0, 0xff8a28, 0xff3a18][i % 3] }),
      );
      scene.add(mesh);
      const mouth = 6.4;
      boss.shots.push({
        mesh,
        x: boss.x + Math.sin(boss.yaw) * mouth,
        y: boss.y + 2.2,
        z: boss.z + Math.cos(boss.yaw) * mouth,
        yaw: boss.yaw + spread,
        life: 2.2,
      });
    }
  }
  for (let i = boss.shots.length - 1; i >= 0; i -= 1) {
    const s = boss.shots[i];
    s.life -= dt;
    s.x += Math.sin(s.yaw) * 16 * dt;
    s.z += Math.cos(s.yaw) * 16 * dt;
    s.mesh.position.set(s.x, s.y, s.z);
    if (Math.hypot(s.x - hero.x, s.z - hero.z) < 1.5 && combat.dodge <= 0) {
      combat.hp = Math.max(0, combat.hp - 9);
      combat.hitFlash = 0.2;
      s.life = 0;
    }
    if (s.life <= 0) {
      s.mesh.parent?.remove(s.mesh);
      boss.shots.splice(i, 1);
    }
  }
  for (const p of combat.pulses) {
    if (Math.hypot(p.x - boss.x, p.z - boss.z) < 3.6) {
      boss.hp -= 8;
      p.life = 0;
    }
  }
  if (combat.slashCool > 0.3 && dist < 6.2) boss.hp -= 0.4;
  if (boss.hp <= 0) {
    boss.hp = 0;
    boss.dead = true;
    boss.active = false;
  }
  void camera;
}

export function hitBoss(boss, amount) {
  if (!boss.dead) boss.hp = Math.max(0, boss.hp - amount);
}
