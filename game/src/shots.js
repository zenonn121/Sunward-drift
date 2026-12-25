// Screenshot scenes staged from the live game so captures are real renders.

import { grantXp } from './gameplay/inventory.js';
import { heightAt } from './world/terrain.js';

function midgame(game) {
  while (game.inv.level < 4) grantXp(game.inv, 20);
  while (game.inv.xp < 28 && game.inv.level === 4) grantXp(game.inv, 1);
  game.inv.items.relic = 3;
  game.inv.items.shard = 2;
  game.inv.items.crate = 3;
  game.inv.items.gear = 1;
  game.inv.items.windcloth = 1;
  game.inv.crafted.boost = true;
  game.inv.crafted.stamina = true;
  game.inv.crafted.glider = true;
  game.glider.unlocked = true;
  game.hero.stamina = 78;
  game.discovered = {
    harbor: 1, windmill: 1, ruins: 1, canopy: 1, lighthouse: 1, observatory: 1, forge: 1, snow: 1,
  };
  game.quests.crates.forEach((c, i) => { if (i < 3) c.taken = true; });
  game.quests.shards.forEach((s, i) => { if (i < 2) s.taken = true; });
  game.quests.gears.picked = true;
  game.quests.gears.delivered = true;
}

function faceToward(x, z, tx, tz, turn = 0) {
  return Math.atan2(tx - x, tz - z) + turn;
}

export function applyShot(game, name) {
  game.title = false;
  game.paused = false;
  game.showQuests = false;
  game.showMap = false;
  game.showInv = false;
  game.showCraft = false;
  game.showJournal = false;
  game.fogEnabled = false;
  game.driving = false;
  game.glider.active = false;
  midgame(game);
  if (name === 'map') {
    game.hero.x = 300; game.hero.z = 300; game.hero.y = heightAt(300, 300);
    game.rig.yaw = 0.6; game.rig.pitch = 0.38; game.rig.dist = 12;
    game.time = 0.36;
    game.showMap = true;
    game.showQuests = false;
    game.showJournal = false;
    game.quests.chapter = 2;
    game.quests.active = 'relay';
    game.fogEnabled = true;
    game.fog = {};
    for (let z = 2; z <= 24; z += 1) {
      for (let x = 2; x <= 24; x += 1) {
        if (Math.hypot(x - 12.5, z - 12.5) < 10.4) game.fog[`${x},${z}`] = 1;
      }
    }
    return;
  }
  if (name === 'rover') {
    game.driving = false;
    game.glider.active = false;
    game.hero.x = 206.4; game.hero.z = 246.8; game.hero.y = heightAt(206.4, 246.8);
    game.hero.pose = 'cover';
    game.rover.x = 212.6; game.rover.z = 244.2; game.rover.y = heightAt(212.6, 244.2);
    game.rover.yaw = -0.85;
    game.time = 0.31;
    game.quests.chapter = 2;
    game.quests.active = 'relay';
    game.modeLabel = 'On foot';
    const cam = { x: 203.4, y: heightAt(203.4, 250.2) + 1.7, z: 250.2 };
    game.hero.yaw = faceToward(game.hero.x, game.hero.z, cam.x, cam.z, 0.42);
    game.shotCam = {
      x: cam.x, y: cam.y, z: cam.z,
      lx: 213.8, ly: heightAt(212.6, 244.2) + 1.7, lz: 243.4,
    };
    return;
  }
  if (name === 'glider') {
    game.glider.active = true;
    game.glider.unlocked = true;
    game.hero.x = 268; game.hero.z = 236; game.hero.y = heightAt(268, 236) + 16;
    game.hero.pose = 'glide';
    game.rover.x = 236; game.rover.z = 268; game.rover.y = heightAt(236, 268);
    game.time = 0.72;
    game.quests.chapter = 3;
    game.quests.active = 'relay';
    game.modeLabel = 'Gliding';
    const cam = { x: 260.2, y: game.hero.y + 3.4, z: 226.4 };
    game.hero.yaw = faceToward(game.hero.x, game.hero.z, cam.x, cam.z, 0.7);
    game.shotCam = {
      x: cam.x, y: cam.y, z: cam.z,
      lx: 270.2, ly: game.hero.y + 1.7, lz: 237.0,
    };
    return;
  }
  if (name === 'night') {
    game.hero.pose = 'talk';
    game.rover.x = 498; game.rover.z = 448; game.rover.y = heightAt(498, 448);
    game.time = 0.90;
    game.quests.active = 'night';
    game.dialogue = { name: 'Nia Vale', text: 'The fireflies only gather after dusk. Stand with me until the lamp steadies.' };
    const cam = { x: 508.4, y: heightAt(508.4, 412.6) + 1.62, z: 412.6 };
    game.hero.x = 516.8; game.hero.z = 424.2; game.hero.y = heightAt(516.8, 424.2);
    game.hero.yaw = faceToward(game.hero.x, game.hero.z, cam.x, cam.z, 0.34);
    game.shotCam = {
      x: cam.x, y: cam.y, z: cam.z,
      lx: 521.6, ly: heightAt(516.8, 424.2) + 5.55, lz: 430.2,
    };
    return;
  }
  game.hero.x = 176.8; game.hero.z = 209.0; game.hero.y = heightAt(176.8, 209.0);
  game.hero.pose = 'cover';
  game.rover.x = 184.6; game.rover.z = 206.6; game.rover.y = heightAt(184.6, 206.6);
  game.rover.yaw = -0.45;
  game.time = 0.278;
  game.quests.chapter = 1;
  game.quests.active = 'relay';
  const cam = { x: 170.4, y: heightAt(170.4, 213.2) + 1.28, z: 213.2 };
  game.hero.yaw = faceToward(game.hero.x, game.hero.z, cam.x, cam.z, 0.42);
  game.shotCam = {
    x: cam.x, y: cam.y, z: cam.z,
    lx: 220.0, ly: heightAt(176.8, 209.0) + 28.6, lz: 196.2,
  };
}
