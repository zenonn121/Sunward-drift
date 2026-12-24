// Screenshot scenes staged from the live game so captures are real renders.

import { heightAt } from './world/terrain.js';

export function applyShot(game, name) {
  game.title = false;
  game.paused = false;
  game.showQuests = false;
  game.showMap = false;
  game.showInv = false;
  game.fogEnabled = false;
  game.driving = false;
  game.glider.active = false;
  if (name === 'map') {
    game.hero.x = 300; game.hero.z = 300; game.hero.y = heightAt(300, 300);
    game.rig.yaw = 0.6; game.rig.pitch = 0.4;
    game.time = 0.36;
    game.showMap = true;
    game.showQuests = true;
    game.quests.chapter = 2;
    game.discovered = { harbor: 1, windmill: 1, ruins: 1, canopy: 1 };
    return;
  }
  if (name === 'rover') {
    game.driving = true;
    game.rover.x = 188; game.rover.z = 250; game.rover.yaw = -0.4;
    game.rover.y = heightAt(188, 250);
    game.hero.x = game.rover.x; game.hero.z = game.rover.z; game.hero.y = game.rover.y;
    game.rig.yaw = -0.25; game.rig.pitch = 0.34; game.rig.dist = 14;
    game.modeLabel = 'Solar Rover';
    game.time = 0.40;
    game.quests.chapter = 1;
    game.quests.active = 'relay';
    return;
  }
  if (name === 'night') {
    game.hero.x = 512; game.hero.z = 418; game.hero.y = heightAt(512, 418);
    game.hero.yaw = 0.6;
    game.rig.yaw = 0.55; game.rig.pitch = 0.18; game.rig.dist = 16;
    game.time = 0.86;
    game.quests.active = 'night';
    game.dialogue = { name: 'Nia Vale', text: 'The fireflies only gather after dusk. Stand with me until the lamp steadies.' };
    return;
  }
  game.hero.x = 172; game.hero.z = 424; game.hero.y = heightAt(172, 424);
  game.hero.yaw = 3.15;
  game.rover.x = 182; game.rover.z = 420; game.rover.y = heightAt(182, 420);
  game.rover.yaw = 3.05;
  game.rig.yaw = 3.18; game.rig.pitch = 0.32; game.rig.dist = 11;
  game.time = 0.30;
  game.quests.chapter = 1;
  game.quests.active = 'relay';
}
