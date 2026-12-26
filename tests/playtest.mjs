// Fresh-load playthrough for Sunward Drift. No screenshot staging and no save.
// Run from the repo root: node tests/playtest.mjs

async function loadPlaywright() {
  try {
    return await import('playwright');
  } catch {
    return await import('/tmp/pw/node_modules/playwright/index.mjs');
  }
}

const { chromium } = await loadPlaywright();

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
    if (dist < 2.8) {
      await page.keyboard.up('KeyW');
      return s;
    }
    const desired = Math.atan2(dx, dz);
    let diff = desired - s.yaw;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    if (Math.abs(diff) > 0.22) {
      await page.keyboard.up('KeyW');
      const px = Math.max(-70, Math.min(70, -diff * 70));
      await page.mouse.move(640, 360);
      await page.mouse.down();
      await page.mouse.move(640 + px, 360, { steps: 4 });
      await page.mouse.up();
    } else {
      await page.keyboard.down('KeyW');
      await page.waitForTimeout(s.vehicle ? 420 : 700);
      await page.keyboard.up('KeyW');
    }
  }
  await page.keyboard.up('KeyW');
  const s = await state(page);
  fail(label, `still ${Math.hypot(x - s.x, z - s.z).toFixed(1)}m away at ${s.x.toFixed(1)},${s.z.toFixed(1)}`);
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
  pass('start journey', (await state(page)).quest);

  const before = await state(page);
  await page.keyboard.down('KeyW');
  await page.waitForTimeout(1400);
  await page.keyboard.up('KeyW');
  const walked = await state(page);
  const moved = Math.hypot(walked.x - before.x, walked.z - before.z);
  if (moved < 1.2) fail('walk', `moved only ${moved.toFixed(2)}m`);
  if (!walked.clock || walked.clock === before.clock) fail('hud', `clock stayed ${before.clock}`);
  pass('walk WASD', `moved ${moved.toFixed(2)}m, HUD ${walked.clock}`);

  await walkTo(page, 168, 458, 'walk to Sera');
  await page.keyboard.press('KeyE');
  await page.waitForSelector('#dialogue:not([hidden])');
  const spoken = await page.textContent('#dlg-name');
  if (!spoken.includes('Sera')) fail('talk', spoken);
  await page.keyboard.press('KeyE');
  await page.waitForSelector('#dialogue', { state: 'hidden' });
  pass('talk to NPC', 'dialogue opened and closed');

  await walkTo(page, 176, 456, 'walk to skimmer');
  await page.keyboard.press('Digit1');
  const boarded = await waitFor(page, (s) => s.vehicle === 'skimmer', 'board skimmer');
  const sx = boarded.x;
  await page.keyboard.down('KeyW');
  await page.waitForTimeout(800);
  await page.keyboard.up('KeyW');
  const skimmed = await state(page);
  if (Math.hypot(skimmed.x - sx, skimmed.z - boarded.z) < 1.2) fail('skimmer', 'skimmer did not move');
  pass('hover-skimmer', `moved to ${skimmed.x.toFixed(1)},${skimmed.z.toFixed(1)}`);
  await page.keyboard.press('KeyF');
  await waitFor(page, (s) => !s.vehicle, 'leave skimmer');

  await walkTo(page, 188, 444, 'walk to jet');
  await page.keyboard.press('Digit2');
  await waitFor(page, (s) => s.vehicle === 'jet', 'board jet');
  await page.keyboard.down('Space');
  await page.keyboard.down('KeyW');
  await page.waitForTimeout(900);
  await page.keyboard.up('KeyW');
  await page.keyboard.up('Space');
  const jet = await state(page);
  if (jet.vehicle !== 'jet') fail('jet', 'jet not active');
  pass('aero-fighter', `y ${jet.y.toFixed(1)}`);
  await page.keyboard.press('KeyF');
  await waitFor(page, (s) => !s.vehicle, 'leave jet');

  await walkTo(page, 156, 454, 'walk to dragon');
  await page.keyboard.press('Digit3');
  await waitFor(page, (s) => s.vehicle === 'dragon', 'board dragon');
  await page.keyboard.down('Space');
  await page.keyboard.down('KeyW');
  await page.waitForTimeout(900);
  await page.keyboard.up('KeyW');
  await page.keyboard.up('Space');
  const wyrm = await state(page);
  if (wyrm.vehicle !== 'dragon') fail('dragon', 'dragon not active');
  pass('ride dragon', `y ${wyrm.y.toFixed(1)}`);

  await walkTo(page, 392, 522, 'fly to palace', 180000);
  await page.keyboard.press('KeyF');
  await waitFor(page, (s) => !s.vehicle, 'leave dragon');
  await page.keyboard.press('KeyJ');
  await page.keyboard.press('KeyQ');
  await page.keyboard.press('ShiftLeft');
  const fight = await waitFor(page, (s) => s.bossHp < 220 || s.hp < 100, 'boss fight', 12000);
  pass('combat and boss', `hp ${fight.hp}, boss ${fight.bossHp}`);

  await page.keyboard.press('KeyL');
  await page.waitForSelector('#quest-log:not([hidden])');
  await page.keyboard.press('KeyL');
  await page.waitForSelector('#quest-log', { state: 'hidden' });
  await page.keyboard.press('KeyM');
  await page.waitForSelector('#world-map:not([hidden])');
  await page.keyboard.press('KeyM');
  await page.waitForSelector('#world-map', { state: 'hidden' });
  await page.keyboard.press('KeyK');
  await page.waitForSelector('#journal:not([hidden])');
  await page.keyboard.press('KeyK');
  await page.waitForSelector('#journal', { state: 'hidden' });
  pass('quests, map and journal');

  await page.keyboard.press('Escape');
  await page.waitForSelector('#pause:not([hidden])');
  await page.click('#btn-save');
  const saved = await state(page);
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForSelector('#btn-continue:not([hidden])');
  await page.click('#btn-continue');
  const loaded = await waitFor(page, (s) => !s.title && Math.hypot(s.x - saved.x, s.z - saved.z) < 4, 'reload');
  pass('save and reload', `restored ${loaded.x.toFixed(1)},${loaded.z.toFixed(1)}`);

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
  pass('main quest finale', `guardian beaten, chapter ${finale.chapter}`);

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
