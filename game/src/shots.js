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
  if (name === 'rover' || name === 'glider') {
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
    game.hero.x = 513.4; game.hero.z = 426.2; game.hero.y = heightAt(513.4, 426.2);
    game.hero.pose = 'talk';
    game.rover.x = 490; game.rover.z = 450; game.rover.y = heightAt(490, 450);
    game.time = 0.90;
    game.quests.active = 'night';
    game.dialogue = { name: 'Nia Vale', text: 'The fireflies only gather after dusk. Stand with me until the lamp steadies.' };
    const cam = { x: 510.8, y: heightAt(514, 426) + 2.6, z: 414.8 };
    game.hero.yaw = faceToward(game.hero.x, game.hero.z, cam.x, cam.z, 0.48);
    game.shotCam = {
      x: cam.x, y: cam.y, z: cam.z,
      lx: 516.4, ly: heightAt(514, 426) + 4.2, lz: 428.6,
    };
    return;
  }
  game.hero.x = 199.4; game.hero.z = 511.0; game.hero.y = heightAt(199.4, 511.0);
  game.hero.pose = 'cover';
  game.rover.x = 194.2; game.rover.z = 507.4; game.rover.y = heightAt(194.2, 507.4);
  game.rover.yaw = -1.9;
  game.time = 0.27;
  game.quests.chapter = 1;
  game.quests.active = 'relay';
  const cam = { x: 202.6, y: heightAt(200, 500) + 2.05, z: 499.2 };
  game.hero.yaw = faceToward(game.hero.x, game.hero.z, cam.x, cam.z, 0.5);
  game.shotCam = {
    x: cam.x, y: cam.y, z: cam.z,
    lx: 197.6, ly: heightAt(198, 508) + 1.5, lz: 509.2,
  };
}
