// Aurelia Isles: height field, biomes, roads, dirt paths, the Glasswater span,
// scatter props, and named landmarks. Everything is generated from a fixed seed.

import { fbm, hash2 } from './noise.js';
import { clamp, dist2, lerp, smoothstep } from './math3d.js';

export const WORLD = 520;
export const SEA = 1.15;
export const SEED = 20261224;

export const LANDMARKS = [
  { id: 'harbor', name: 'Solstice Harbor', x: 118, z: 392, r: 28, kind: 'harbor', blurb: 'Sun-bleached docks and market sails.' },
  { id: 'windmill', name: 'Windmill Ridge', x: 156, z: 148, r: 26, kind: 'windmill', blurb: 'Three mills turning over gold grass.' },
  { id: 'observatory', name: 'Cinderpeak Observatory', x: 292, z: 78, r: 24, kind: 'observatory', blurb: 'A brass dome on the black peak.' },
  { id: 'canopy', name: 'Emerald Canopy Camp', x: 412, z: 214, r: 26, kind: 'canopy', blurb: 'Tents under giant leaf-crowns.' },
  { id: 'temple', name: 'Sunken Temple of Tides', x: 308, z: 418, r: 26, kind: 'temple', blurb: 'Tidal stairs into a drowned hall.' },
  { id: 'lighthouse', name: 'Glasswater Lighthouse', x: 438, z: 368, r: 22, kind: 'lighthouse', blurb: 'A glass lamp over the east strait.' },
];

export const ROADS = [
  ['harbor', 'windmill'],
  ['windmill', 'observatory'],
  ['observatory', 'canopy'],
  ['canopy', 'lighthouse'],
  ['lighthouse', 'temple'],
  ['temple', 'harbor'],
  ['harbor', 'temple'],
  ['windmill', 'canopy'],
];

export const PATHS = [
  ['harbor', 'canopy'],
  ['observatory', 'lighthouse'],
  ['windmill', 'temple'],
];

const landmarkById = Object.fromEntries(LANDMARKS.map((l) => [l.id, l]));

function islandMask(x, z) {
  const cx = 268;
  const cz = 268;
  const dx = (x - cx) / 210;
  const dz = (z - cz) / 198;
  const main = 1 - Math.hypot(dx, dz);
  const east = 1 - Math.hypot((x - 430) / 78, (z - 300) / 92);
  const south = 1 - Math.hypot((x - 300) / 90, (z - 430) / 70);
  const west = 1 - Math.hypot((x - 120) / 86, (z - 360) / 80);
  return Math.max(main, east * 0.95, south * 0.9, west * 0.92);
}

export function rawHeight(x, z) {
  const mask = islandMask(x, z);
  const n = fbm(x * 0.012, z * 0.012, SEED, 5);
  const ridge = fbm(x * 0.03, z * 0.03, SEED + 7, 3);
  let h = SEA - 3.4 + mask * 10.5 + n * 7.2 + ridge * 2.4;
  const peak = Math.exp(-((x - 292) ** 2 + (z - 78) ** 2) / 2800);
  h += peak * 28;
  const mill = Math.exp(-((x - 156) ** 2 + (z - 148) ** 2) / 4200);
  h += mill * 9;
  const bowl = Math.exp(-((x - 308) ** 2 + (z - 418) ** 2) / 1600);
  h -= bowl * 3.4;
  return h;
}

function closestOnSegment(px, pz, ax, az, bx, bz) {
  const vx = bx - ax;
  const vz = bz - az;
  const len2 = vx * vx + vz * vz || 1;
  const t = clamp(((px - ax) * vx + (pz - az) * vz) / len2, 0, 1);
  const x = ax + vx * t;
  const z = az + vz * t;
  return { x, z, t, d: dist2(px, pz, x, z) };
}

function networkDistance(x, z, pairs) {
  let best = 1e9;
  for (const [a, b] of pairs) {
    const A = landmarkById[a];
    const B = landmarkById[b];
    const hit = closestOnSegment(x, z, A.x, A.z, B.x, B.z);
    if (hit.d < best) best = hit.d;
  }
  return best;
}

export function roadDistance(x, z) {
  return networkDistance(x, z, ROADS);
}

export function pathDistance(x, z) {
  return networkDistance(x, z, PATHS);
}

export function bridgeInfo(x, z) {
  const a = landmarkById.lighthouse;
  const b = landmarkById.canopy;
  const hit = closestOnSegment(x, z, a.x, a.z, b.x, b.z);
  const mid = hit.t > 0.28 && hit.t < 0.72;
  return { ...hit, on: hit.d < 5.2 && mid };
}

export function heightAt(x, z) {
  let h = rawHeight(x, z);
  const rd = roadDistance(x, z);
  if (rd < 7.5) {
    const flatten = 1 - smoothstep(3.2, 7.5, rd);
    const target = Math.max(h, SEA + 0.55);
    h = lerp(h, target, flatten * 0.72);
  }
  const pd = pathDistance(x, z);
  if (pd < 4.2) {
    h = lerp(h, Math.max(h, SEA + 0.4), (1 - smoothstep(1.6, 4.2, pd)) * 0.35);
  }
  const br = bridgeInfo(x, z);
  if (br.on) h = Math.max(h, SEA + 3.4);
  for (const lm of LANDMARKS) {
    const d = dist2(x, z, lm.x, lm.z);
    if (d < lm.r) {
      const pad = lm.kind === 'temple' ? SEA + 0.35 : Math.max(rawHeight(lm.x, lm.z), SEA + 1.1);
      h = lerp(h, pad, 1 - smoothstep(lm.r * 0.35, lm.r, d));
    }
  }
  return h;
}

export function biomeAt(x, z) {
  const h = heightAt(x, z);
  if (h < SEA + 0.05) return 'water';
  if (bridgeInfo(x, z).on) return 'bridge';
  if (roadDistance(x, z) < 3.4) return 'road';
  if (pathDistance(x, z) < 2.1) return 'path';
  if (h > 22) return 'cinder';
  if (h > 14) return 'ridge';
  const dCanopy = dist2(x, z, 412, 214);
  if (dCanopy < 70) return 'jungle';
  const dHarbor = dist2(x, z, 118, 392);
  if (dHarbor < 56 || h < SEA + 1.3) return 'sand';
  const dTemple = dist2(x, z, 308, 418);
  if (dTemple < 40) return 'marsh';
  return 'meadow';
}

export function groundColor(x, z) {
  const b = biomeAt(x, z);
  const n = hash2(x | 0, z | 0, SEED);
  switch (b) {
    case 'water': return [0.12, 0.42 + n * 0.08, 0.58];
    case 'sand': return [0.93, 0.80, 0.46];
    case 'road': return [0.42, 0.36, 0.30];
    case 'path': return [0.55, 0.42, 0.26];
    case 'bridge': return [0.62, 0.48, 0.32];
    case 'cinder': return [0.28, 0.18, 0.16];
    case 'ridge': return [0.55, 0.50, 0.28];
    case 'jungle': return [0.12, 0.46 + n * 0.1, 0.22];
    case 'marsh': return [0.22, 0.42, 0.34];
    default: return [0.34 + n * 0.08, 0.66, 0.26];
  }
}

export function isBlocked(x, z) {
  if (x < 8 || z < 8 || x > WORLD - 8 || z > WORLD - 8) return true;
  const h = heightAt(x, z);
  if (h < SEA - 0.15 && !bridgeInfo(x, z).on) return true;
  return false;
}

export function scatterProps() {
  const trees = [];
  const rocks = [];
  const flowers = [];
  for (let i = 0; i < 900; i += 1) {
    const x = 16 + hash2(i, 3, SEED) * (WORLD - 32);
    const z = 16 + hash2(i, 9, SEED + 2) * (WORLD - 32);
    const h = heightAt(x, z);
    if (h < SEA + 0.6) continue;
    if (roadDistance(x, z) < 5 || pathDistance(x, z) < 3) continue;
    if (LANDMARKS.some((lm) => dist2(x, z, lm.x, lm.z) < lm.r * 0.7)) continue;
    const biome = biomeAt(x, z);
    const s = 0.7 + hash2(i, 11, SEED) * 0.9;
    if (biome === 'jungle' || (biome === 'meadow' && hash2(i, 1, SEED) > 0.45)) {
      trees.push({ x, z, y: h, s, kind: biome === 'jungle' ? 'palmish' : 'round' });
    } else if (biome === 'cinder' || biome === 'ridge') {
      rocks.push({ x, z, y: h, s: s * 0.8 });
    } else if (hash2(i, 5, SEED) > 0.7) {
      flowers.push({ x, z, y: h, hue: hash2(i, 8, SEED) });
    }
  }
  return { trees, rocks, flowers };
}

export function nearestRoadPoint(x, z) {
  let best = { d: 1e9, x, z };
  for (const [a, b] of ROADS) {
    const A = landmarkById[a];
    const B = landmarkById[b];
    const hit = closestOnSegment(x, z, A.x, A.z, B.x, B.z);
    if (hit.d < best.d) best = hit;
  }
  return best;
}

export function routeWaypoints(fromX, fromZ, toX, toZ) {
  const start = nearestRoadPoint(fromX, fromZ);
  const end = nearestRoadPoint(toX, toZ);
  const pts = [{ x: fromX, z: fromZ }];
  if (start.d < 40) pts.push({ x: start.x, z: start.z });
  const steps = 18;
  for (let i = 1; i < steps; i += 1) {
    const t = i / steps;
    const x = lerp(start.x, end.x, t);
    const z = lerp(start.z, end.z, t);
    const snap = nearestRoadPoint(x, z);
    pts.push(snap.d < 18 ? { x: snap.x, z: snap.z } : { x, z });
  }
  pts.push({ x: end.x, z: end.z });
  pts.push({ x: toX, z: toZ });
  return pts;
}

export function landmarkByName(id) {
  return landmarkById[id];
}
