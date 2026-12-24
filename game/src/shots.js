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
    game.showQuests = true;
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
    game.hero.x = 268; game.hero.z = 236; game.hero.y = heightAt(268, 236) + 18;
    game.hero.yaw = 0.55;
    game.hero.pose = 'glide';
    game.rover.x = 236; game.rover.z = 268; game.rover.y = heightAt(236, 268);
    game.time = 0.72;
    game.quests.chapter = 3;
    game.quests.active = 'relay';
    game.modeLabel = 'Gliding';
    game.shotCam = {
      x: 261, y: heightAt(268, 236) + 20.2, z: 244,
      lx: 292, ly: heightAt(300, 180) + 8, lz: 188,
    };
    return;
  }
  if (name === 'night') {
    game.hero.x = 512.5; game.hero.z = 428; game.hero.y = heightAt(512.5, 428);
    game.hero.yaw = Math.atan2(510.2 - 512.5, 422.4 - 428);
    game.hero.pose = 'talk';
    game.rover.x = 506; game.rover.z = 434; game.rover.y = heightAt(506, 434);
    game.time = 0.90;
    game.quests.active = 'night';
    game.dialogue = { name: 'Nia Vale', text: 'The fireflies only gather after dusk. Stand with me until the lamp steadies.' };
    game.shotCam = {
      x: 510.2, y: heightAt(514, 428) + 1.95, z: 422.4,
      lx: 518, ly: heightAt(520, 434) + 3.2, lz: 434,
    };
    return;
  }
  game.hero.x = 198; game.hero.z = 512; game.hero.y = heightAt(198, 512);
  game.hero.yaw = Math.PI - 0.35;
  game.hero.pose = 'cover';
  game.rover.x = 203.4; game.rover.z = 510.2; game.rover.y = heightAt(203.4, 510.2);
  game.rover.yaw = 0.4;
  game.time = 0.27;
  game.quests.chapter = 1;
  game.quests.active = 'relay';
  game.shotCam = {
    x: 194.2, y: heightAt(198, 512) + 2.05, z: 507.2,
    lx: 222, ly: heightAt(230, 520) + 2.2, lz: 524,
  };
}
