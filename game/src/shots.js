// Screenshot scenes staged from the live game so captures are real renders.

import { grantXp } from './gameplay/inventory.js';
import { heightAt } from './world/terrain.js';

function midgame(game) {
  while (game.inv.level < 4) grantXp(game.inv, 20);
  game.inv.items.coin = 48;
  game.inv.items.relic = 3;
  game.hero.stamina = 86;
  game.discovered = {
    harbor: 1, windmill: 1, ruins: 1, canopy: 1, lighthouse: 1, observatory: 1, forge: 1, snow: 1,
    neon: 1, palace: 1, desert: 1,
  };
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
  if (name === 'neon' || name === 'neon-flight') {
    game.time = 0.90;
    game.weather = 'clear';
    game.quests.chapter = 3;
    game.quests.active = 'relay';
    game.vehicles.jet.x = 500;
    game.vehicles.jet.z = 262;
    game.vehicles.jet.y = heightAt(530, 300) + 24;
    game.vehicles.jet.yaw = 0.62;
    game.vehicles.jet.ridden = true;
    game.vehicles.jet.speed = 27;
    game.vehicles.active = game.vehicles.jet;
    game.hero.x = game.vehicles.jet.x;
    game.hero.z = game.vehicles.jet.z;
    game.hero.y = game.vehicles.jet.y;
    game.modeLabel = 'jet  86 km/h';
    game.prompt = 'WASD fly · Space lift · twin thrusters';
    game.shotCam = {
      x: 500 - Math.sin(0.62) * 20 + 4.5,
      y: heightAt(530, 300) + 28,
      z: 262 - Math.cos(0.62) * 20,
      lx: 526, ly: heightAt(530, 300) + 34, lz: 300,
    };
    return;
  }
  if (name === 'dragon' || name === 'dragon-vista') {
    game.time = 0.42;
    game.quests.chapter = 2;
    game.quests.active = 'relay';
    game.vehicles.dragon.x = 318;
    game.vehicles.dragon.z = 322;
    game.vehicles.dragon.y = heightAt(318, 322) + 34;
    game.vehicles.dragon.yaw = 0.7;
    game.vehicles.dragon.ridden = true;
    game.vehicles.dragon.speed = 20;
    game.vehicles.active = game.vehicles.dragon;
    game.hero.x = 318;
    game.hero.z = 322;
    game.hero.y = game.vehicles.dragon.y + 2.4;
    game.hero.pose = 'glide';
    game.modeLabel = 'dragon  64 km/h';
    game.prompt = 'WASD fly · Space wing boost · dragonfire';
    game.shotCam = {
      x: 318 - Math.sin(0.7) * 14 - 18,
      y: heightAt(318, 322) + 38,
      z: 322 - Math.cos(0.7) * 14,
      lx: 348, ly: heightAt(348, 312) + 8, lz: 312,
    };
    return;
  }
  if (name === 'boss' || name === 'boss-battle') {
    game.time = 0.70;
    game.quests.chapter = 4;
    game.quests.active = 'relay';
    game.hero.x = 392;
    game.hero.z = 522;
    game.hero.y = heightAt(396, 520);
    game.hero.pose = 'talk';
    game.hero.yaw = 0.25;
    game.boss.active = true;
    game.boss.hp = 148;
    game.boss.phaseName = 'FLAME SWEEP';
    game.boss.x = 404;
    game.boss.z = 530;
    game.boss.y = heightAt(404, 530) + 3.4;
    game.modeLabel = 'On foot';
    game.prompt = 'J Slash · Q Solar Pulse · Shift Dodge';
    game.shotCam = { x: 390, y: heightAt(390, 512) + 5.0, z: 512, lx: 406, ly: heightAt(404, 530) + 3.0, lz: 532 };
    return;
  }
  game.time = 0.278;
  game.quests.chapter = 1;
  game.quests.active = 'relay';
  game.hero.x = 164;
  game.hero.z = 456;
  game.hero.y = heightAt(164, 456);
  game.hero.pose = 'cover';
  game.hero.yaw = 0.08;
  game.vehicles.skimmer.x = 174;
  game.vehicles.skimmer.z = 460;
  game.vehicles.skimmer.yaw = 0.15;
  game.vehicles.dragon.x = 154;
  game.vehicles.dragon.z = 462;
  game.modeLabel = 'On foot';
  game.prompt = 'E board skimmer · 1/2/3 mounts';
  game.shotCam = {
    x: 168, y: heightAt(168, 442) + 8.6, z: 442,
    lx: 168, ly: heightAt(168, 468) + 3.4, lz: 472,
  };
}
