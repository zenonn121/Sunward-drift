// Main questline in four chapters plus a finale, and eight-plus side quests.

import { LANDMARKS } from '../world/terrain.js';

export const QUEST_IDS = [
  'relay', 'crates', 'shards', 'gears', 'lens', 'escort', 'race', 'photo', 'puzzle', 'fish', 'night', 'guardian',
  'lanterns', 'cairn',
];

export function createQuests() {
  return {
    active: 'relay',
    chapter: 0,
    relayStep: 0,
    crates: [
      { x: 154, z: 478, taken: false }, { x: 182, z: 456, taken: false },
      { x: 148, z: 450, taken: false }, { x: 190, z: 480, taken: false }, { x: 170, z: 440, taken: false },
    ],
    shards: [
      { x: 240, z: 280, taken: false }, { x: 360, z: 200, taken: false },
      { x: 300, z: 360, taken: false }, { x: 450, z: 320, taken: false },
    ],
    gears: { picked: false, delivered: false },
    lens: false,
    escort: { started: false, done: false },
    race: { best: null, running: false, t: 0 },
    photos: { harbor: false, peak: false, light: false },
    puzzle: { step: 0, done: false },
    fish: 0,
    night: false,
    guardian: false,
    lanterns: [false, false, false],
    cairn: false,
    log: {},
  };
}

export function questCatalog(q) {
  return [
    { id: 'relay', title: 'The Solstice Relay', kind: 'main', detail: chapterText(q) },
    { id: 'crates', title: 'Lost Cargo Crates', kind: 'side', detail: `Recover harbor crates (${q.crates.filter((c) => c.taken).length}/5).` },
    { id: 'shards', title: 'Ancient Sun Shards', kind: 'side', detail: `Gather shards (${q.shards.filter((s) => s.taken).length}/4).` },
    { id: 'gears', title: 'Windmill Gear Delivery', kind: 'side', detail: q.gears.delivered ? 'Mills turning true.' : 'Fetch the spare gear from Emerald Canopy.' },
    { id: 'lens', title: 'Lighthouse Lens Check', kind: 'side', detail: q.lens ? 'Lens aligned.' : 'Realign the Glasswater lens.' },
    { id: 'escort', title: 'Lantern Escort', kind: 'side', detail: q.escort.done ? 'Toma reached the harbor.' : 'Walk Toma from the canopy road to Solstice Harbor.' },
    { id: 'race', title: 'Ridge Time Trial', kind: 'side', detail: 'Drive the rover from harbor to Windmill Ridge under 55s.' },
    { id: 'photo', title: 'Vista Plates', kind: 'side', detail: 'Photograph harbor, Snowcrown and the lighthouse.' },
    { id: 'puzzle', title: 'Tideglass Sequence', kind: 'side', detail: q.puzzle.done ? 'Ruins awakened.' : 'Strike the ruin pillars in tide order.' },
    { id: 'fish', title: 'Glasswater Catch', kind: 'side', detail: `Land three glassfin (${q.fish}/3).` },
    { id: 'night', title: 'Firefly Vigil', kind: 'side', detail: q.night ? 'Vigil kept.' : 'Night only: meet Nia at the lighthouse lamp.' },
    { id: 'guardian', title: 'Cinderpeak Guardian', kind: 'side', detail: q.guardian ? 'Guardian calmed.' : 'Face the ember warden above Cinderpeak.' },
    { id: 'lanterns', title: 'Canopy Lanterns', kind: 'side', detail: `Light the canopy lanterns (${(q.lanterns || []).filter(Boolean).length}/3).` },
    { id: 'cairn', title: 'Snowcrown Cairn', kind: 'side', detail: q.cairn ? 'Cairn marked.' : 'Set the summit cairn on Snowcrown Peak.' },
  ];
}

function chapterText(q) {
  const chapters = [
    'Speak with Elder Sera at Solstice Harbor.',
    'Carry the spark to Windmill Ridge.',
    'Wake the Tideglass Ruins, then climb Cinderpeak.',
    'Light Glasswater, then face the Cinderpeak guardian.',
    'The Solstice Relay is complete.',
  ];
  return chapters[Math.min(q.chapter, 4)];
}

export function objectiveOf(q) {
  if (q.active === 'relay') {
    if (q.chapter <= 0) return { x: 168, z: 468, label: 'Elder Sera' };
    if (q.chapter === 1) return { x: 198, z: 198, label: 'Windmill Ridge' };
    if (q.chapter === 2) return q.puzzle.done ? { x: 338, z: 108, label: 'Cinderpeak Observatory' } : { x: 372, z: 492, label: 'Tideglass Ruins' };
    if (q.chapter === 3) return { x: 528, z: 438, label: 'Glasswater Lighthouse' };
    if (q.chapter === 4) return { x: 338, z: 108, label: 'Cinderpeak Guardian' };
    return { x: 338, z: 108, label: 'Cinderpeak' };
  }
  const map = {
    crates: q.crates.find((c) => !c.taken) || { x: 168, z: 468 },
    shards: q.shards.find((s) => !s.taken) || { x: 338, z: 108 },
    gears: q.gears.picked ? { x: 198, z: 198 } : { x: 498, z: 252 },
    lens: { x: 528, z: 438 },
    escort: { x: 168, z: 468 },
    race: { x: 198, z: 198 },
    photo: { x: 292, z: 78 },
    puzzle: { x: 372, z: 492 },
    fish: { x: 540, z: 450 },
    night: { x: 528, z: 438 },
    guardian: { x: 338, z: 128 },
    lanterns: { x: 492, z: 248 },
    cairn: { x: 292, z: 86 },
  };
  const o = map[q.active] || { x: 168, z: 468 };
  return { x: o.x, z: o.z, label: questCatalog(q).find((i) => i.id === q.active)?.title || 'Objective' };
}

export function trackerText(q) {
  const item = questCatalog(q).find((i) => i.id === q.active);
  return item ? item.detail : '';
}

export { LANDMARKS };
