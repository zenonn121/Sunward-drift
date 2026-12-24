// Main quest The Solstice Relay plus four side quests, inventory and interact prompts.

import { dist2 } from './math3d.js';
import { LANDMARKS } from './world.js';

export const QUEST_ORDER = ['relay', 'crates', 'shards', 'gears', 'lens'];

export function createQuests() {
  const crates = [
    { id: 'c1', x: 102, z: 404, taken: false },
    { id: 'c2', x: 134, z: 378, taken: false },
    { id: 'c3', x: 96, z: 368, taken: false },
    { id: 'c4', x: 148, z: 410, taken: false },
    { id: 'c5', x: 124, z: 360, taken: false },
  ];
  const shards = [
    { id: 's1', x: 200, z: 250, taken: false },
    { id: 's2', x: 340, z: 160, taken: false },
    { id: 's3', x: 250, z: 330, taken: false },
    { id: 's4', x: 380, z: 300, taken: false },
  ];
  return {
    active: 'relay',
    relayStep: 0,
    crates,
    shards,
    gears: { picked: false, delivered: false, x: 418, z: 220 },
    lens: { done: false },
    log: {
      relay: { title: 'The Solstice Relay', state: 'active', detail: 'Carry the dawn spark to every landmark, starting at Solstice Harbor.' },
      crates: { title: 'Lost Cargo Crates', state: 'open', detail: 'Five crates washed up around Solstice Harbor. Recover them all.' },
      shards: { title: 'Ancient Sun Shards', state: 'open', detail: 'Four sun shards glitter across the isles. Gather them for the observatory.' },
      gears: { title: 'Windmill Gear Delivery', state: 'open', detail: 'Collect the spare gear at Emerald Canopy Camp and fit it at Windmill Ridge.' },
      lens: { title: 'Lighthouse Lens Check', state: 'open', detail: 'Climb Glasswater Lighthouse and realign the cracked lens.' },
    },
  };
}

export function cratesFound(q) {
  return q.crates.filter((c) => c.taken).length;
}

export function shardsFound(q) {
  return q.shards.filter((s) => s.taken).length;
}

export function objectiveOf(q) {
  if (q.active === 'relay') {
    const lm = LANDMARKS[q.relayStep] || LANDMARKS[LANDMARKS.length - 1];
    return { x: lm.x, z: lm.z, label: lm.name, quest: q.log.relay.title };
  }
  if (q.active === 'crates') {
    const left = q.crates.find((c) => !c.taken);
    return left ? { x: left.x, z: left.z, label: 'Lost crate', quest: q.log.crates.title } : { x: 118, z: 392, label: 'Solstice Harbor', quest: q.log.crates.title };
  }
  if (q.active === 'shards') {
    const left = q.shards.find((s) => !s.taken);
    return left ? { x: left.x, z: left.z, label: 'Sun shard', quest: q.log.shards.title } : { x: 292, z: 78, label: 'Cinderpeak Observatory', quest: q.log.shards.title };
  }
  if (q.active === 'gears') {
    if (!q.gears.picked) return { x: q.gears.x, z: q.gears.z, label: 'Spare gear', quest: q.log.gears.title };
    return { x: 156, z: 148, label: 'Windmill Ridge', quest: q.log.gears.title };
  }
  return { x: 438, z: 368, label: 'Glasswater Lighthouse', quest: q.log.lens.title };
}

export function trackerText(q) {
  if (q.active === 'relay') {
    const lm = LANDMARKS[Math.min(q.relayStep, LANDMARKS.length - 1)];
    return `Relay ${Math.min(q.relayStep + 1, 6)}/6 · Reach ${lm.name}`;
  }
  if (q.active === 'crates') return `Crates ${cratesFound(q)}/5 · Search Solstice Harbor`;
  if (q.active === 'shards') return `Shards ${shardsFound(q)}/4 · Comb the isles`;
  if (q.active === 'gears') return q.gears.picked ? 'Deliver the gear to Windmill Ridge' : 'Pick up the gear at Emerald Canopy Camp';
  return q.lens.done ? 'Lens aligned' : 'Inspect the lens at Glasswater Lighthouse';
}

export function interact(q, x, z) {
  const notes = [];
  for (const c of q.crates) {
    if (!c.taken && dist2(x, z, c.x, c.z) < 3.2) {
      c.taken = true;
      notes.push('Recovered a lost cargo crate.');
      if (cratesFound(q) === 5) q.log.crates.state = 'done';
    }
  }
  for (const s of q.shards) {
    if (!s.taken && dist2(x, z, s.x, s.z) < 3.2) {
      s.taken = true;
      notes.push('Pocketed an Ancient Sun Shard.');
      if (shardsFound(q) === 4) q.log.shards.state = 'done';
    }
  }
  if (!q.gears.picked && dist2(x, z, q.gears.x, q.gears.z) < 3.5) {
    q.gears.picked = true;
    notes.push('Took the windmill gear from camp.');
  }
  if (q.gears.picked && !q.gears.delivered && dist2(x, z, 156, 148) < 10) {
    q.gears.delivered = true;
    q.log.gears.state = 'done';
    notes.push('Fitted the gear. The mills spin true.');
  }
  if (!q.lens.done && dist2(x, z, 438, 368) < 10) {
    q.lens.done = true;
    q.log.lens.state = 'done';
    notes.push('The lighthouse lens clicks into focus.');
  }
  const lm = LANDMARKS[q.relayStep];
  if (lm && dist2(x, z, lm.x, lm.z) < 12) {
    q.relayStep += 1;
    notes.push(`Relay spark set at ${lm.name}.`);
    if (q.relayStep >= LANDMARKS.length) {
      q.log.relay.state = 'done';
      notes.push('The Solstice Relay is complete. The isles answer with light.');
    }
  }
  return notes;
}

export function cycleQuest(q, dir) {
  const i = QUEST_ORDER.indexOf(q.active);
  q.active = QUEST_ORDER[(i + dir + QUEST_ORDER.length) % QUEST_ORDER.length];
}
