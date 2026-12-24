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
  game.discovered = {
    harbor: 1, windmill: 1, ruins: 1, canopy: 1, lighthouse: 1, observatory: 1, forge: 1, snow: 1,
  };
  if (name === 'map') {
    game.hero.x = 300; game.hero.z = 300; game.hero.y = heightAt(300, 300);
    game.rig.yaw = 0.6; game.rig.pitch = 0.38; game.rig.dist = 12;
    game.time = 0.36;
    game.showMap = true;
    game.showQuests = true;
    game.quests.chapter = 2;
    game.quests.active = 'relay';
    return;
  }
  if (name === 'rover') {
    game.driving = true;
    game.rover.x = 176; game.rover.z = 292; game.rover.yaw = -0.15;
    game.rover.y = heightAt(176, 292);
    game.rover.speed = 14;
    game.hero.x = game.rover.x; game.hero.z = game.rover.z; game.hero.y = game.rover.y;
    game.rig.yaw = -0.05; game.rig.pitch = 0.28; game.rig.dist = 12;
    game.shotCam = { x: 166, y: heightAt(176, 292) + 4.6, z: 304, lx: 188, ly: heightAt(198, 210) + 5, lz: 236 };
    game.modeLabel = 'Solar Rover  46 km/h';
    game.time = 0.42;
    game.quests.chapter = 1;
    game.quests.active = 'relay';
    return;
  }
  if (name === 'night') {
    game.hero.x = 522; game.hero.z = 428; game.hero.y = heightAt(522, 428);
    game.hero.yaw = 0.15;
    game.rover.x = 512; game.rover.z = 432; game.rover.y = heightAt(512, 432);
    game.time = 0.88;
    game.quests.active = 'night';
    game.dialogue = { name: 'Nia Vale', text: 'The fireflies only gather after dusk. Stand with me until the lamp steadies.' };
    game.shotCam = { x: 516, y: heightAt(522, 428) + 2.6, z: 416, lx: 528, ly: heightAt(528, 438) + 6.2, lz: 438 };
    return;
  }
  game.hero.x = 164; game.hero.z = 484; game.hero.y = heightAt(164, 484) + 0.3;
  game.hero.yaw = 3.3;
  game.rover.x = 176; game.rover.z = 482; game.rover.y = heightAt(176, 482) + 0.3;
  game.rover.yaw = 3.2;
  game.time = 0.28;
  game.quests.chapter = 1;
  game.quests.active = 'relay';
  game.shotCam = { x: 156, y: heightAt(168, 468) + 7.4, z: 500, lx: 170, ly: heightAt(168, 468) + 4.6, lz: 464 };
}
