// Melee slash, solar pulse, dodge roll, enemy packs and floating health bars.

import * as THREE from 'three';
import { heightAt } from '../world/terrain.js';

function bar() {
  const g = new THREE.Group();
  const back = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.14), new THREE.MeshBasicMaterial({ color: 0x201010 }));
  const fill = new THREE.Mesh(new THREE.PlaneGeometry(1.24, 0.09), new THREE.MeshBasicMaterial({ color: 0xff5a4a }));
  fill.position.z = 0.01;
  g.add(back, fill);
  g.userData.fill = fill;
  return g;
}

function nameplate(text) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = 'rgba(12,8,10,0.72)';
  ctx.fillRect(8, 12, 240, 40);
  ctx.fillStyle = '#ffe7a0';
  ctx.font = 'bold 28px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(text, 128, 42);
  const tex = new THREE.CanvasTexture(canvas);
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(1.8, 0.45),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }),
  );
  return mesh;
}

function minion(x, z, kind) {
  const g = new THREE.Group();
  const hide = new THREE.MeshStandardMaterial({
    color: kind === 'wisp' ? 0xc43a28 : 0x8a2030,
    emissive: 0x4a1008,
    emissiveIntensity: 0.25,
  });
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 0.7, 3, 8), hide);
  body.rotation.z = Math.PI / 2;
  body.position.y = 0.7;
  const head = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.42, 6), hide);
  head.rotation.z = -Math.PI / 2;
  head.position.set(0.55, 0.78, 0);
  const wingL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.04, 1.1), hide);
  wingL.position.set(0, 0.85, 0.55);
  const wingR = wingL.clone();
  wingR.position.z = -0.55;
  g.add(body, head, wingL, wingR);
  const hp = bar();
  hp.position.y = 1.85;
  g.add(hp);
  const plate = nameplate(kind === 'wisp' ? 'Vault Wisp' : 'Vault Guardian');
  plate.position.y = 2.2;
  g.add(plate);
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  const y = heightAt(x, z);
  g.position.set(x, y, z);
  return {
    kind, mesh: g, hpBar: hp, plate, x, z, y,
    hp: 36, max: 36, yaw: 0, cool: 0, alive: true,
  };
}

export function createCombat() {
  const foes = [
    minion(392, 526, 'guard'), minion(408, 526, 'guard'), minion(400, 522, 'wisp'),
    minion(388, 534, 'guard'), minion(412, 534, 'wisp'),
  ];
  const pulses = [];
  return {
    hp: 100, maxHp: 100, dodge: 0, slashCool: 0, pulseCool: 0,
    foes, pulses, hitFlash: 0,
  };
}

export function spawnPulse(combat, scene, x, y, z, yaw) {
  const mesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.3, 8, 6),
    new THREE.MeshBasicMaterial({ color: 0xffe08a }),
  );
  mesh.position.set(x, y + 1.2, z);
  scene.add(mesh);
  combat.pulses.push({ mesh, x, y: y + 1.2, z, yaw, life: 1.1 });
}

export function updateCombat(combat, hero, input, dt, camera) {
  combat.slashCool = Math.max(0, combat.slashCool - dt);
  combat.pulseCool = Math.max(0, combat.pulseCool - dt);
  combat.dodge = Math.max(0, combat.dodge - dt);
  combat.hitFlash = Math.max(0, combat.hitFlash - dt);
  let slashed = false;
  let pulsed = false;
  if (input.take('slash') && combat.slashCool <= 0) {
    combat.slashCool = 0.38;
    slashed = true;
    for (const foe of combat.foes) {
      if (!foe.alive) continue;
      const dx = foe.x - hero.x;
      const dz = foe.z - hero.z;
      if (Math.hypot(dx, dz) < 3.2 && Math.cos(Math.atan2(dx, dz) - hero.yaw) > 0.15) {
        foe.hp -= 14;
      }
    }
  }
  if (input.take('pulse') && combat.pulseCool <= 0) {
    combat.pulseCool = 0.7;
    pulsed = true;
  }
  if (input.take('dodge') && combat.dodge <= 0 && hero.stamina > 12) {
    combat.dodge = 0.45;
    hero.stamina -= 12;
    hero.x += Math.sin(hero.yaw) * 3.2;
    hero.z += Math.cos(hero.yaw) * 3.2;
  }
  for (const foe of combat.foes) {
    if (!foe.alive) {
      foe.mesh.visible = false;
      continue;
    }
    if (foe.hp <= 0) {
      foe.alive = false;
      foe.mesh.visible = false;
      continue;
    }
    const dx = hero.x - foe.x;
    const dz = hero.z - foe.z;
    const dist = Math.hypot(dx, dz) || 1;
    foe.yaw = Math.atan2(dx, dz);
    if (dist > 2.2) {
      foe.x += (dx / dist) * 3.4 * dt;
      foe.z += (dz / dist) * 3.4 * dt;
    }
    foe.y = heightAt(foe.x, foe.z);
    foe.cool -= dt;
    if (dist < 2.4 && foe.cool <= 0 && combat.dodge <= 0) {
      combat.hp = Math.max(0, combat.hp - 7);
      combat.hitFlash = 0.2;
      foe.cool = 1.1;
    }
    foe.mesh.position.set(foe.x, foe.y, foe.z);
    foe.mesh.rotation.y = foe.yaw;
    foe.hpBar.quaternion.copy(camera.quaternion);
    foe.plate.quaternion.copy(camera.quaternion);
    foe.hpBar.userData.fill.scale.x = Math.max(0.05, foe.hp / foe.max);
    foe.hpBar.userData.fill.position.x = (foe.hp / foe.max - 1) * 0.62;
  }
  for (let i = combat.pulses.length - 1; i >= 0; i -= 1) {
    const p = combat.pulses[i];
    p.life -= dt;
    p.x += Math.sin(p.yaw) * 28 * dt;
    p.z += Math.cos(p.yaw) * 28 * dt;
    p.mesh.position.set(p.x, p.y, p.z);
    for (const foe of combat.foes) {
      if (foe.alive && Math.hypot(foe.x - p.x, foe.z - p.z) < 1.6) {
        foe.hp -= 18;
        p.life = 0;
      }
    }
    if (p.life <= 0) {
      p.mesh.parent?.remove(p.mesh);
      combat.pulses.splice(i, 1);
    }
  }
  if (combat.hp <= 0) {
    combat.hp = combat.maxHp;
    hero.x = 168;
    hero.z = 448;
    hero.y = heightAt(hero.x, hero.z);
  }
  return { slashed, pulsed };
}

export function livingFoes(combat) {
  return combat.foes.filter((f) => f.alive).length;
}
