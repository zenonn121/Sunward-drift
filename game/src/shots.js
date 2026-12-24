// Screenshot scenes: each stages the live game so a capture is a real render.

import { LANDMARKS, heightAt } from './world.js';

export function applyShot(game, name) {
  game.title = false;
  game.showHelp = false;
  game.showQuests = false;
  game.showMap = false;
  game.driving = false;
  const harbor = LANDMARKS[0];
  if (name === 'map') {
    game.mina.x = 200;
    game.mina.z = 280;
    game.mina.y = heightAt(200, 280);
    game.yawCam = 0.7;
    game.pitchCam = 0.42;
    game.camDist = 12;
    game.time = 0.38;
    game.showMap = true;
    game.quests.active = 'relay';
    game.quests.relayStep = 1;
    return;
  }
  if (name === 'rover') {
    game.driving = true;
    game.rover.x = 168;
    game.rover.z = 292;
    game.rover.yaw = -0.85;
    game.rover.y = heightAt(168, 292);
    game.mina.x = game.rover.x;
    game.mina.z = game.rover.z;
    game.yawCam = -0.7;
    game.pitchCam = 0.26;
    game.camDist = 10;
    game.time = 0.40;
    game.quests.active = 'relay';
    game.quests.relayStep = 1;
    return;
  }
  if (name === 'quest') {
    game.mina.x = 168;
    game.mina.z = 168;
    game.mina.y = heightAt(168, 168);
    game.mina.yaw = 0.5;
    game.yawCam = 0.55;
    game.pitchCam = 0.24;
    game.camDist = 12;
    game.time = 0.35;
    game.showQuests = true;
    game.quests.active = 'gears';
    game.quests.relayStep = 2;
    game.rover.x = 176;
    game.rover.z = 162;
    game.rover.y = heightAt(176, 162);
    return;
  }
  if (name === 'night') {
    game.driving = true;
    game.rover.x = 428;
    game.rover.z = 348;
    game.rover.y = heightAt(428, 348);
    game.rover.yaw = 0.35;
    game.mina.x = game.rover.x;
    game.mina.z = game.rover.z;
    game.yawCam = 0.28;
    game.pitchCam = 0.18;
    game.camDist = 16;
    game.time = 0.86;
    game.quests.active = 'lens';
    return;
  }
  game.mina.x = 124;
  game.mina.z = 352;
  game.mina.y = heightAt(game.mina.x, game.mina.z);
  game.mina.yaw = 0.4;
  game.yawCam = 2.55;
  game.pitchCam = 0.30;
  game.camDist = 11;
  game.time = 0.36;
  game.quests.active = 'relay';
  game.quests.relayStep = 1;
  game.rover.x = 132;
  game.rover.z = 348;
  game.rover.y = heightAt(game.rover.x, game.rover.z);
  game.rover.yaw = 0.2;
}
