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
  game.weather = 'clear';
  game.dialogue = null;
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
  if (name === 'drive') {
    game.driving = true;
    game.weather = 'rain';
    game.time = 0.50;
    game.quests.chapter = 2;
    game.quests.active = 'relay';
    game.modeLabel = 'Solar Rover  42 km/h';
    game.rover.x = 392; game.rover.z = 474; game.rover.y = heightAt(392, 474);
    game.rover.yaw = 2.05;
    game.rover.speed = 13;
    game.hero.x = game.rover.x; game.hero.z = game.rover.z; game.hero.y = game.rover.y;
    const cam = { x: 399.4, y: heightAt(399.4, 467.6) + 1.72, z: 467.6 };
    game.shotCam = {
      x: cam.x, y: cam.y, z: cam.z,
      lx: 376.8, ly: game.rover.y + 1.55, lz: 486.2,
    };
    return;
  }
  if (name === 'vista') {
    game.hero.x = 176; game.hero.z = 478; game.hero.y = heightAt(176, 478);
    game.hero.pose = 'cover';
    game.rover.x = 184; game.rover.z = 482; game.rover.y = heightAt(184, 482);
    game.rover.yaw = 0.4;
    game.time = 0.30;
    game.quests.chapter = 1;
    game.quests.active = 'relay';
    const cam = { x: 154, y: heightAt(154, 512) + 8.4, z: 512 };
    game.hero.yaw = faceToward(game.hero.x, game.hero.z, cam.x, cam.z, 0.12);
    game.shotCam = {
      x: cam.x, y: cam.y, z: cam.z,
      lx: 188, ly: heightAt(176, 470) + 4.6, lz: 456,
    };
    return;
  }
  if (name === 'snow') {
    game.hero.x = 292; game.hero.z = 90; game.hero.y = heightAt(292, 90);
    game.hero.pose = 'cover';
    game.rover.x = 304; game.rover.z = 96; game.rover.y = heightAt(304, 96);
    game.rover.yaw = -0.7;
    game.time = 0.50;
    game.weather = 'storm';
    game.quests.active = 'cairn';
    game.quests.chapter = 2;
    const cam = { x: 283.2, y: heightAt(286, 98) + 3.4, z: 99.4 };
    game.hero.yaw = faceToward(game.hero.x, game.hero.z, cam.x, cam.z, 0.22);
    game.shotCam = {
      x: cam.x, y: cam.y, z: cam.z,
      lx: 300.4, ly: heightAt(292, 86) + 2.6, lz: 82.2,
    };
    return;
  }
  if (name === 'quests') {
    game.hero.x = 368; game.hero.z = 478; game.hero.y = heightAt(368, 478);
    game.hero.pose = 'talk';
    game.time = 0.48;
    game.showQuests = true;
    game.quests.chapter = 2;
    game.quests.active = 'puzzle';
    game.dialogue = { name: 'Ira Moss', text: 'The pillars wake in tide order: low, mid, high.' };
    const cam = { x: 352, y: heightAt(352, 498) + 3.2, z: 498 };
    game.hero.yaw = faceToward(game.hero.x, game.hero.z, cam.x, cam.z, 0.18);
    game.shotCam = {
      x: cam.x, y: cam.y, z: cam.z,
      lx: 374, ly: heightAt(372, 478) + 3.6, lz: 476,
    };
    return;
  }
  if (name === 'canopy') {
    game.hero.x = 488; game.hero.z = 246; game.hero.y = heightAt(488, 246);
    game.hero.pose = 'talk';
    game.time = 0.70;
    game.quests.active = 'lanterns';
    game.quests.chapter = 2;
    game.quests.lanterns = [true, true, false];
    game.dialogue = { name: 'Lumen Pell', text: 'Two lanterns hold. Light the last and the canopy road stays kind.' };
    const cam = { x: 472, y: heightAt(472, 262) + 2.4, z: 262 };
    game.hero.yaw = faceToward(game.hero.x, game.hero.z, cam.x, cam.z, 0.2);
    game.shotCam = {
      x: cam.x, y: cam.y, z: cam.z,
      lx: 494, ly: heightAt(488, 246) + 2.8, lz: 242,
    };
    return;
  }
  if (name === 'rover' || name === 'glider' || name === 'rainfly') {
    game.glider.active = true;
    game.glider.unlocked = true;
    game.hero.x = 498; game.hero.z = 392; game.hero.y = heightAt(498, 392) + 24;
    game.hero.pose = 'glide';
    game.rover.x = 470; game.rover.z = 410; game.rover.y = heightAt(470, 410);
    game.time = 0.50;
    game.weather = name === 'rainfly' ? 'rain' : 'clear';
    game.quests.chapter = 3;
    game.quests.active = 'relay';
    game.modeLabel = 'Gliding';
    const cam = { x: 490.2, y: game.hero.y + 2.6, z: 382.4 };
    game.hero.yaw = faceToward(game.hero.x, game.hero.z, cam.x, cam.z, 0.42);
    game.shotCam = {
      x: cam.x, y: cam.y, z: cam.z,
      lx: 526, ly: heightAt(528, 438) + 7.2, lz: 434,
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
  game.rover.x = 186.2; game.rover.z = 208.2; game.rover.y = heightAt(186.2, 208.2);
  game.rover.yaw = -0.55;
  game.time = 0.278;
  game.quests.chapter = 1;
  game.quests.active = 'relay';
  const cam = { x: 164.8, y: heightAt(164.8, 219.4) + 2.05, z: 219.4 };
  game.hero.yaw = faceToward(game.hero.x, game.hero.z, cam.x, cam.z, 0.42);
  game.shotCam = {
    x: cam.x, y: cam.y, z: cam.z,
    lx: 208.4, ly: heightAt(176.8, 209.0) + 18.8, lz: 192.6,
  };
}
