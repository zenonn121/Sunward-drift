// Fresh-load playthrough for Sunward Drift. No screenshot staging and no save.
// Run from the repo root: node tests/playtest.mjs
// Playwright is resolved from PLAYWRIGHT_MODULE, ./node_modules, or /tmp/pw/node_modules.

import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';

const require = createRequire(import.meta.url);
function loadPlaywright() {
  const candidates = [
    process.env.PLAYWRIGHT_MODULE,
    'playwright',
    '/tmp/pw/node_modules/playwright/index.mjs',
  ].filter(Boolean);
  for (const id of candidates) {
    try {
      if (id.startsWith('/') || id.startsWith('.')) return pathToFileURL(id).href;
      return pathToFileURL(require.resolve(id)).href;
    } catch { /* try the next location */ }
  }
  throw new Error('Playwright is not installed. Set PLAYWRIGHT_MODULE to its index.mjs.');
}

const { chromium } = await import(loadPlaywright());

const BASE = process.env.SUNWARD_URL || 'http://127.0.0.1:8080/';
const errors = [];
const steps = [];

function pass(name, detail = '') {
  steps.push(`PASS  ${name}${detail ? ' — ' + detail : ''}`);
  console.log(steps[steps.length - 1]);
}

function fail(name, detail) {
  steps.push(`FAIL  ${name} — ${detail}`);
  console.log(steps[steps.length - 1]);
  throw new Error(`${name}: ${detail}`);
}

async function state(page) {
  return page.evaluate(() => window.__sunward.state());
}

async function waitFor(page, pred, label, ms = 8000) {
  const start = Date.now();
  while (Date.now() - start < ms) {
    const s = await state(page);
    if (pred(s)) return s;
    await page.waitForTimeout(80);
  }
  fail(label, 'timed out');
}

async function walkTo(page, x, z, label, limit = 180000) {
  const start = Date.now();
  while (Date.now() - start < limit) {
    const s = await state(page);
    const dx = x - s.x;
    const dz = z - s.z;
    const dist = Math.hypot(dx, dz);
    if (dist < 2.6) {
      await page.keyboard.up('KeyW');
      return s;
    }
    const desired = Math.atan2(dx, dz);
    let diff = desired - s.yaw;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    if (Math.abs(diff) > 0.2) {
      await page.keyboard.up('KeyW');
      const px = Math.max(-70, Math.min(70, -diff * 70));
      await page.mouse.move(640, 360);
      await page.mouse.down();
      await page.mouse.move(640 + px, 360, { steps: 4 });
      await page.mouse.up();
    } else {
      await page.keyboard.down('KeyW');
      await page.waitForTimeout(700);
      await page.keyboard.up('KeyW');
    }
  }
  await page.keyboard.up('KeyW');
  const s = await state(page);
  fail(label, `still ${Math.hypot(x - s.x, z - s.z).toFixed(1)}m away at ${s.x.toFixed(1)},${s.z.toFixed(1)} yaw ${s.yaw.toFixed(2)} paused ${s.paused} dialogue ${s.dialogue}`);
}

const browser = await chromium.launch({
  headless: true,
  args: ['--use-gl=angle', '--enable-webgl', '--ignore-gpu-blocklist'],
});
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });

try {
  await page.goto(BASE, { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.__sunward && document.getElementById('title') && !document.getElementById('btn-new').hidden);
  const title = await state(page);
  if (!title.title) fail('title', 'title screen missing');
  pass('title screen');

  await page.click('#btn-new');
  await waitFor(page, (s) => !s.title, 'start');
  const started = await state(page);
  pass('start journey', started.quest);

  const before = await state(page);
  await page.keyboard.down('KeyW');
  await page.waitForTimeout(700);
  await page.keyboard.up('KeyW');
  const walked = await state(page);
  const moved = Math.hypot(walked.x - before.x, walked.z - before.z);
  if (moved < 1.2) fail('walk', `moved only ${moved.toFixed(2)}m`);
  if (!walked.clock || walked.clock === before.clock) fail('hud', `clock stayed ${before.clock}`);
  if (!walked.levelLine.includes('Lv')) fail('hud', 'level line missing');
  const hudClock = await page.textContent('#clock');
  const hudQuest = await page.textContent('#quest-detail');
  if (!hudClock || !hudQuest) fail('hud', 'HUD nodes empty');
  pass('walk WASD', `moved ${moved.toFixed(2)}m, HUD ${walked.clock}`);

  const yaw0 = (await state(page)).yaw;
  await page.mouse.move(500, 340);
  await page.mouse.down();
  await page.mouse.move(620, 340);
  await page.mouse.up();
  await page.waitForTimeout(200);
  const yaw1 = (await state(page)).yaw;
  if (Math.abs(yaw1 - yaw0) < 0.05) fail('mouse look', `yaw stayed ${yaw0.toFixed(2)}`);
  pass('mouse camera', `yaw ${yaw0.toFixed(2)} -> ${yaw1.toFixed(2)}`);

  const y0 = (await state(page)).y;
  await page.keyboard.press('Space');
  await page.waitForTimeout(180);
  const y1 = (await state(page)).y;
  if (y1 <= y0 + 0.15) fail('jump', `y ${y0.toFixed(2)} -> ${y1.toFixed(2)}`);
  pass('jump', `y ${y0.toFixed(2)} -> ${y1.toFixed(2)}`);
  await page.waitForTimeout(500);

  await walkTo(page, 168, 458, 'walk to Sera');
  await page.keyboard.press('KeyE');
  await page.waitForSelector('#dialogue:not([hidden])');
  const spoken = await page.textContent('#dlg-name');
  if (!spoken.includes('Sera')) fail('talk', spoken);
  await page.keyboard.press('KeyE');
  await page.waitForSelector('#dialogue', { state: 'hidden' });
  const afterTalk = await state(page);
  if (afterTalk.chapter < 1) fail('talk', 'chapter did not advance');
  pass('talk to NPC', 'dialogue opened and closed');

  await page.keyboard.press('KeyQ');
  await page.waitForSelector('#quest-log:not([hidden])');
  await page.keyboard.press('Digit2');
  await page.keyboard.press('KeyQ');
  await page.waitForSelector('#quest-log', { state: 'hidden' });
  const side = await page.textContent('#quest-title');
  if (!side.includes('Cargo')) fail('side quest', side);
  pass('accept side quest', side);
  await walkTo(page, 154, 478, 'walk to crate');
  await page.keyboard.press('KeyE');
  const crate = await waitFor(page, (s) => s.crates >= 1, 'crate objective');
  pass('side quest objective', `crates ${crate.crates}/5`);

  await page.keyboard.press('KeyM');
  await page.waitForSelector('#world-map:not([hidden])');
  if (!(await page.locator('#minimap').isHidden())) fail('map', 'minimap still visible');
  await page.keyboard.press('KeyM');
  await page.waitForSelector('#world-map', { state: 'hidden' });
  pass('map open and close');

  await page.keyboard.press('KeyJ');
  await page.waitForSelector('#journal:not([hidden])');
  await page.keyboard.press('KeyJ');
  await page.waitForSelector('#journal', { state: 'hidden' });
  await page.keyboard.press('KeyI');
  await page.waitForSelector('#inventory:not([hidden])');
  await page.keyboard.press('KeyI');
  await page.waitForSelector('#inventory', { state: 'hidden' });
  pass('journal and satchel');

  await walkTo(page, 240, 280, 'walk to shard');
  await page.keyboard.press('KeyE');
  await walkTo(page, 198, 210, 'walk to windcloth');
  await page.keyboard.press('KeyE');
  if ((await state(page)).dialogue) await page.keyboard.press('KeyE');
  await walkTo(page, 360, 200, 'walk to second shard');
  await page.keyboard.press('KeyE');
  if ((await state(page)).dialogue) await page.keyboard.press('KeyE');
  await page.keyboard.press('KeyC');
  await page.waitForSelector('#craft:not([hidden])');
  await page.click('#btn-craft');
  const crafted = await waitFor(page, (s) => s.crafted.glider, 'craft glider');
  await page.keyboard.press('KeyC');
  pass('craft upgrade', `glider ${crafted.crafted.glider}, shards ${crafted.items.shard}`);

  await page.keyboard.press('KeyM');
  await page.waitForSelector('#world-map:not([hidden])');
  const harborBox = await page.locator('#map-canvas').boundingBox();
  await page.mouse.click(harborBox.x + (168 / 640) * harborBox.width, harborBox.y + (468 / 640) * harborBox.height);
  await waitFor(page, (s) => Math.hypot(s.x - 172, s.z - 472) < 10, 'return via harbor waystone');
  await walkTo(page, 178, 446, 'walk to rover');
  await page.keyboard.press('KeyF');
  const mounted = await waitFor(page, (s) => s.driving, 'mount rover');
  const rx = mounted.x;
  await page.keyboard.down('KeyW');
  await page.waitForTimeout(900);
  await page.keyboard.up('KeyW');
  const drove = await state(page);
  if (Math.hypot(drove.x - rx, drove.z - mounted.z) < 1.5) fail('drive', 'rover did not move');
  pass('mount and drive rover', `moved to ${drove.x.toFixed(1)},${drove.z.toFixed(1)}`);
  await page.keyboard.press('KeyF');
  await waitFor(page, (s) => !s.driving, 'dismount');

  await page.keyboard.press('KeyG');
  const flying = await waitFor(page, (s) => s.gliding, 'glider');
  await page.keyboard.down('Space');
  await page.keyboard.down('KeyW');
  await page.waitForTimeout(800);
  await page.keyboard.up('KeyW');
  await page.keyboard.up('Space');
  const air = await state(page);
  if (!air.gliding && air.y < flying.y) fail('fly', 'glider did not stay active');
  pass('glider flight', `mode ${air.mode}, y ${air.y.toFixed(1)}`);

  await page.keyboard.press('KeyM');
  await page.waitForSelector('#world-map:not([hidden])');
  const box = await page.locator('#map-canvas').boundingBox();
  const discovered = await state(page);
  if (!discovered.discovered.harbor) fail('fast travel', 'harbor waystone not lit');
  await page.mouse.click(box.x + (168 / 640) * box.width, box.y + (468 / 640) * box.height);
  const traveled = await waitFor(page, (s) => Math.hypot(s.x - 172, s.z - 472) < 8, 'fast travel');
  pass('fast travel', `arrived ${traveled.x.toFixed(1)},${traveled.z.toFixed(1)}`);

  await page.keyboard.press('Escape');
  await page.waitForSelector('#pause:not([hidden])');
  await page.click('#btn-save');
  const saved = await state(page);
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForSelector('#btn-continue:not([hidden])');
  await page.click('#btn-continue');
  const loaded = await waitFor(page, (s) => !s.title && Math.hypot(s.x - saved.x, s.z - saved.z) < 3, 'reload');
  pass('save and reload', `restored ${loaded.x.toFixed(1)},${loaded.z.toFixed(1)}`);

  const nightStart = Date.now();
  let night = await state(page);
  while (night.night < 0.55 && Date.now() - nightStart < 120000) {
    await page.waitForTimeout(1000);
    night = await state(page);
  }
  if (night.night < 0.55) fail('night', `night stayed ${night.night.toFixed(2)} at ${night.clock}`);
  pass('time to night', night.clock);

  const fps = await page.evaluate(() => new Promise((resolve) => {
    let frames = 0;
    const t0 = performance.now();
    const tick = (now) => {
      frames += 1;
      if (now - t0 >= 3000) resolve(frames / ((now - t0) / 1000));
      else requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }));
  pass('fps free roam', fps.toFixed(1));

  await page.goto(BASE + '?playtest=1', { waitUntil: 'domcontentloaded' });
  await page.click('#btn-new');
  const finale = await page.evaluate(() => window.__sunward.finishFinale());
  if (!finale.guardian || finale.chapter < 5) fail('main quest finale', JSON.stringify(finale));
  pass('main quest finale', `guardian beaten, chapter ${finale.chapter}, hits ${finale.hits}`);

  if (errors.length) fail('console', errors.join(' | '));
  pass('console errors', '0');
  console.log('FPS', fps.toFixed(1));
  console.log('ALL STEPS PASSED');
} catch (err) {
  console.log('PLAYTEST FAILED', err.message);
  console.log('CONSOLE', errors.length, errors.join(' | '));
  process.exitCode = 1;
} finally {
  await browser.close();
}
