// Obsidian-Crimson Wyrm boss: phases, flame sweep, fireballs and a top health bar state.

import * as THREE from 'three';
import { heightAt } from '../world/terrain.js';
import { dragonMesh } from './vehicles.js';

export function createBoss() {
  const group = dragonMesh(0x6a1018, 0x1a080c);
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
  boss.phaseName = 'FLAME SWEEP';
  boss.group.visible = true;
  boss.group.scale.setScalar(2.45);
  boss.yaw = Math.PI;
  boss.group.position.set(boss.x, boss.y, boss.z);
  boss.group.rotation.y = boss.yaw;
  for (let i = 0; i < 11; i += 1) {
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.48 + (i % 3) * 0.1, 8, 6),
      new THREE.MeshBasicMaterial({ color: i % 2 ? 0xff6a22 : 0xffc44a }),
    );
    const t = 0.18 + i * 0.09;
    mesh.position.set(
      boss.x + Math.sin(boss.yaw) * (3.2 + i * 1.05) + ((i % 3) - 1) * 0.55,
      boss.y + 1.4 - t * 0.25,
      boss.z + Math.cos(boss.yaw) * (3.2 + i * 1.05),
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
  boss.phaseName = boss.phase === 1 ? 'FLAME SWEEP' : boss.phase === 2 ? 'EMBER RAIN' : 'CRIMSON DIVE';
  boss.yaw = Math.atan2(hero.x - boss.x, hero.z - boss.z);
  boss.group.position.set(boss.x, boss.y + Math.sin(t * 1.4) * 0.4, boss.z);
  boss.group.rotation.y = boss.yaw;
  if (boss.wingL) boss.wingL.rotation.x = Math.sin(t * 6) * 0.4;
  if (boss.wingR) boss.wingR.rotation.x = -Math.sin(t * 6) * 0.4;
  boss.cool -= dt;
  if (boss.cool <= 0) {
    boss.cool = boss.phase === 3 ? 0.7 : 1.15;
    const n = boss.phase === 1 ? 5 : boss.phase === 2 ? 8 : 3;
    for (let i = 0; i < n; i += 1) {
      const spread = (i - (n - 1) / 2) * 0.16;
      const mesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.36, 8, 6),
        new THREE.MeshBasicMaterial({ color: 0xff6a22 }),
      );
      scene.add(mesh);
      boss.shots.push({ mesh, x: boss.x, y: boss.y + 1.1, z: boss.z, yaw: boss.yaw + spread, life: 2.2 });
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
