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
  if (name === 'neon' || name === 'neon-flight' || name === 'starspire') {
    game.time = 0.90;
    game.weather = 'clear';
    game.quests.chapter = 3;
    game.quests.active = 'relay';
    const yaw = Math.atan2(530 - 516, 300 - 276);
    game.vehicles.jet.x = 516;
    game.vehicles.jet.z = 276;
    game.vehicles.jet.y = heightAt(530, 300) + 16;
    game.vehicles.jet.yaw = yaw;
    game.vehicles.jet.ridden = true;
    game.vehicles.jet.speed = 27;
    game.vehicles.active = game.vehicles.jet;
    game.hero.x = game.vehicles.jet.x;
    game.hero.z = game.vehicles.jet.z;
    game.hero.y = game.vehicles.jet.y;
    game.modeLabel = 'sun-kite  86 km/h';
    game.prompt = 'WASD fly · Space lift · twin wake trails';
    game.shotCam = {
      x: 516 - Math.sin(yaw) * 12 - Math.cos(yaw) * 5.5,
      y: heightAt(530, 300) + 17.2,
      z: 276 - Math.cos(yaw) * 12 + Math.sin(yaw) * 5.5,
      lx: 529, ly: heightAt(530, 300) + 22, lz: 300,
    };
    return;
  }
  if (name === 'dragon' || name === 'dragon-vista') {
    game.time = 0.42;
    game.quests.chapter = 2;
    game.quests.active = 'relay';
    game.vehicles.dragon.x = 300;
    game.vehicles.dragon.z = 280;
    game.vehicles.dragon.y = heightAt(300, 280) + 34;
    game.vehicles.dragon.yaw = 0.72;
    game.vehicles.dragon.ridden = true;
    game.vehicles.dragon.speed = 20;
    game.vehicles.active = game.vehicles.dragon;
    game.hero.x = 300;
    game.hero.z = 280;
    game.hero.y = game.vehicles.dragon.y + 0.55;
    game.hero.pose = 'ride';
    game.hero.yaw = 0.72;
    game.modeLabel = 'sky-wyrm  64 km/h';
    game.prompt = 'WASD fly · Space wing boost';
    game.shotCam = {
      x: 300 - Math.sin(0.72) * 16,
      y: heightAt(300, 280) + 40,
      z: 280 - Math.cos(0.72) * 16,
      lx: 346, ly: heightAt(346, 314) + 8, lz: 318,
    };
    return;
  }
  if (name === 'boss' || name === 'boss-battle') {
    game.time = 0.78;
    game.quests.chapter = 3;
    game.quests.active = 'relay';
    game.hero.x = 400;
    game.hero.z = 522;
    game.hero.y = heightAt(400, 522);
    game.hero.pose = 'talk';
    game.hero.yaw = 0.02;
    game.boss.active = true;
    game.boss.hp = 148;
    game.boss.phaseName = 'VAULT FLARE';
    game.boss.x = 400;
    game.boss.z = 538;
    game.boss.y = heightAt(400, 538) + 2.4;
    game.boss.yaw = Math.PI + 0.35;
    const flank = [[390, 530], [410, 530]];
    game.combat.foes.forEach((foe, i) => {
      if (i < 2) {
        foe.x = flank[i][0];
        foe.z = flank[i][1];
        foe.mesh.position.set(foe.x, heightAt(foe.x, foe.z), foe.z);
        foe.mesh.visible = true;
      } else foe.mesh.visible = false;
    });
    game.modeLabel = 'On foot';
    game.prompt = 'J Slash · Q Solar Pulse · Shift Dodge';
    game.shotCam = { x: 400, y: heightAt(400, 512) + 3.1, z: 512, lx: 400, ly: heightAt(400, 538) + 2.8, lz: 538 };
    return;
  }
  game.time = 0.278;
  game.quests.chapter = 1;
  game.quests.active = 'relay';
  game.hero.x = 166;
  game.hero.z = 454;
  game.hero.y = heightAt(166, 454);
  game.hero.pose = 'cover';
  game.hero.yaw = 0.05;
  game.vehicles.skimmer.x = 172;
  game.vehicles.skimmer.z = 456;
  game.vehicles.skimmer.yaw = 0.1;
  game.vehicles.dragon.x = 158;
  game.vehicles.dragon.z = 458;
  game.modeLabel = 'On foot';
  game.prompt = 'E board skimmer · 1/2/3 mounts';
  game.shotCam = {
    x: 168, y: heightAt(168, 444) + 3.6, z: 444,
    lx: 168, ly: heightAt(168, 470) + 4.2, lz: 474,
  };
}
