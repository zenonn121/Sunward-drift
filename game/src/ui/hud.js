// Live HUD: quest tracker, compass, stamina, clock, quest log and satchel.

import { questCatalog, trackerText } from '../gameplay/quests.js';
import { LANDMARKS } from '../world/terrain.js';
import { paintMap } from './maps.js';

export function bindHud() {
  return {
    questCard: document.getElementById('quest-card'),
    statusCard: document.getElementById('status-card'),
    compassBar: document.getElementById('compass-bar'),
    questTitle: document.getElementById('quest-title'),
    questDetail: document.getElementById('quest-detail'),
    questKicker: document.getElementById('quest-kicker'),
    clock: document.getElementById('clock'),
    mode: document.getElementById('mode'),
    level: document.getElementById('level-line'),
    stam: document.getElementById('stam-fill'),
    hp: document.getElementById('hp-fill'),
    coins: document.getElementById('coin-line'),
    bossBar: document.getElementById('boss-bar'),
    bossFill: document.getElementById('boss-fill'),
    bossPhase: document.getElementById('boss-phase'),
    prompt: document.getElementById('prompt'),
    toast: document.getElementById('toast'),
    banner: document.getElementById('banner'),
    compass: document.getElementById('compass-label'),
    mini: document.getElementById('minimap'),
    miniTick: -1,
    mapCanvas: document.getElementById('map-canvas'),
    questLog: document.getElementById('quest-log'),
    questList: document.getElementById('quest-list'),
    worldMap: document.getElementById('world-map'),
    inventory: document.getElementById('inventory'),
    invList: document.getElementById('inv-list'),
    craft: document.getElementById('craft'),
    craftList: document.getElementById('craft-list'),
    journal: document.getElementById('journal'),
    journalList: document.getElementById('journal-list'),
    hud: document.getElementById('hud'),
    title: document.getElementById('title'),
    pause: document.getElementById('pause'),
    dialogue: document.getElementById('dialogue'),
    dlgName: document.getElementById('dlg-name'),
    dlgText: document.getElementById('dlg-text'),
  };
}

export function drawHud(ui, game) {
  const item = questCatalog(game.quests).find((q) => q.id === game.quests.active);
  ui.questKicker.textContent = item?.kind === 'main' ? 'MAIN QUEST' : 'SIDE QUEST';
  ui.questTitle.textContent = item?.title || 'Explore';
  ui.questDetail.textContent = trackerText(game.quests);
  const hours = Math.floor(game.time * 24);
  const mins = Math.floor((game.time * 24 - hours) * 60);
  const night = game.night > 0.55;
  const phase = game.golden > 0.4 ? 'Golden hour' : night ? 'Night' : 'Day';
  ui.clock.textContent = `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')} · ${phase} · ${game.weather}`;
  ui.mode.textContent = game.modeLabel;
  ui.level.textContent = `Lv ${game.inv.level} · ${game.inv.xp} XP · Relics ${game.inv.items.relic || 0}/8`;
  ui.stam.style.width = `${game.hero.stamina}%`;
  if (ui.hp) ui.hp.style.width = `${game.combat?.hp ?? 100}%`;
  if (ui.coins) ui.coins.textContent = `Coins ${game.inv.items.coin || 0}`;
  if (ui.bossBar) {
    const boss = game.boss;
    ui.bossBar.hidden = !boss || !boss.active || boss.dead;
    if (boss && ui.bossFill) ui.bossFill.style.width = `${(boss.hp / boss.max) * 100}%`;
    if (boss && ui.bossPhase) ui.bossPhase.textContent = boss.phaseName;
  }
  ui.prompt.textContent = game.prompt;
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  const idx = Math.round(((game.yaw % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2) / (Math.PI / 4)) % 8;
  const ox = game.objective?.x;
  const oz = game.objective?.z;
  const dist = Number.isFinite(ox) && Number.isFinite(oz) ? Math.hypot(game.x - ox, game.z - oz) : 0;
  ui.compass.textContent = `${dirs[idx]}  ${game.objective.label}  ${dist.toFixed(0)}m`;
  ui.mini.hidden = Boolean(game.showMap);
  ui.questCard.hidden = Boolean(game.showMap);
  ui.statusCard.hidden = Boolean(game.showMap || game.showQuests);
  ui.compassBar.hidden = Boolean(game.showMap);
  ui.prompt.hidden = Boolean(game.showMap);
  if (!game.showMap && ((performance.now() / 180) | 0) !== ui.miniTick) {
    ui.miniTick = (performance.now() / 180) | 0;
    paintMap(ui.mini, game, false);
  }
  ui.questLog.hidden = !game.showQuests || game.showMap;
  ui.worldMap.hidden = !game.showMap;
  ui.inventory.hidden = !game.showInv;
  ui.craft.hidden = !game.showCraft;
  ui.journal.hidden = !game.showJournal;
  ui.pause.hidden = !game.paused;
  ui.title.hidden = !game.title;
  ui.hud.hidden = Boolean(game.title);
  if (game.showMap) paintMap(ui.mapCanvas, game, true);
  if (game.showQuests) {
    ui.questList.innerHTML = '';
    for (const q of questCatalog(game.quests)) {
      const li = document.createElement('li');
      li.className = game.quests.active === q.id ? 'active' : '';
      li.innerHTML = `<strong>${q.title}</strong><span> — ${q.detail}</span>`;
      ui.questList.appendChild(li);
    }
  }
  if (game.showInv) {
    ui.invList.innerHTML = Object.entries(game.inv.items).map(([k, v]) => `<li>${k}: ${v}</li>`).join('');
  }
  if (game.showCraft) {
    const c = game.inv.crafted;
    ui.craftList.innerHTML = [
      `Solar Boost — ${c.boost ? 'fitted' : 'gear + shard'}`,
      `Thermal Glider — ${c.glider ? 'fitted' : 'windcloth + 2 shards'}`,
      `Stamina Broth — ${c.stamina ? 'brewed' : '2 glassfin'}`,
    ].map((t) => `<li>${t}</li>`).join('');
  }
  if (game.showJournal) {
    const places = LANDMARKS.filter((lm) => game.discovered[lm.id]);
    const relics = game.inv.items.relic || 0;
    ui.journalList.innerHTML = [
      `<li><strong>Relics</strong> — ${relics}/8 recovered</li>`,
      `<li><strong>Level</strong> — Lv ${game.inv.level} · ${game.inv.xp} XP</li>`,
      ...places.map((lm) => `<li><strong>${lm.name}</strong> — ${lm.region}</li>`),
    ].join('') || '<li>No places recorded yet.</li>';
  }
}

export function toast(ui, text) {
  ui.toast.textContent = text;
  ui.toast.classList.add('show');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => ui.toast.classList.remove('show'), 2400);
}

export function banner(ui, text) {
  ui.banner.textContent = text;
  ui.banner.classList.add('show');
  clearTimeout(banner._t);
  banner._t = setTimeout(() => ui.banner.classList.remove('show'), 2600);
}
