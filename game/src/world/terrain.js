// Height, moisture and biome fields for the Aurelia Isles, plus the terrain mesh.

import * as THREE from 'three';
import { fbm, hash2 } from './noise.js';

export const WORLD = 640;
export const SEA = 0.0;
export const SEED = 20261224;

export const LANDMARKS = [
  { id: 'harbor', name: 'Sunward Harbor', x: 168, z: 468, r: 46, region: 'Sunward Harbor' },
  { id: 'windmill', name: 'Windmill Ridge', x: 198, z: 198, r: 32, region: 'Emerald Highlands' },
  { id: 'observatory', name: 'Cinderpeak Observatory', x: 338, z: 108, r: 30, region: 'Cinderpeak' },
  { id: 'canopy', name: 'Crystal Forest', x: 492, z: 248, r: 34, region: 'Twilight Crystal Forest' },
  { id: 'ruins', name: 'Tideglass Ruins', x: 372, z: 492, r: 32, region: 'Tideglass Shore' },
  { id: 'lighthouse', name: 'Glasswater Lighthouse', x: 528, z: 438, r: 28, region: 'Glasswater' },
  { id: 'forge', name: 'Emberkiln Forge', x: 430, z: 168, r: 30, region: 'Emberkiln' },
  { id: 'snow', name: 'Snowcrown Peak', x: 292, z: 78, r: 28, region: 'Snow Tundra' },
  { id: 'neon', name: 'Astral Starspire', x: 530, z: 300, r: 36, region: 'Astral Starspire' },
  { id: 'palace', name: 'Sunken Sun-Vault', x: 400, z: 530, r: 34, region: 'Sunken Sun-Vault' },
  { id: 'desert', name: 'Sunscar Dunes', x: 118, z: 300, r: 40, region: 'Golden Desert' },
];

export const ROADS = [
  ['harbor', 'windmill'], ['windmill', 'observatory'], ['observatory', 'snow'],
  ['observatory', 'forge'], ['forge', 'canopy'], ['canopy', 'lighthouse'],
  ['lighthouse', 'ruins'], ['ruins', 'harbor'], ['windmill', 'canopy'],
  ['harbor', 'desert'], ['desert', 'windmill'], ['canopy', 'neon'], ['neon', 'lighthouse'],
  ['ruins', 'palace'], ['palace', 'lighthouse'],
];

const byId = Object.fromEntries(LANDMARKS.map((l) => [l.id, l]));

function islandMask(x, z) {
  const main = 1 - Math.hypot((x - 330) / 250, (z - 310) / 240);
  const east = 1 - Math.hypot((x - 520) / 96, (z - 340) / 124);
  const south = 1 - Math.hypot((x - 360) / 124, (z - 500) / 82);
  const west = 1 - Math.hypot((x - 170) / 104, (z - 430) / 100);
  return Math.max(main, east * 0.96, south * 0.92, west * 0.94);
}

function heightRaw(x, z) {
  const mask = islandMask(x, z);
  const n = fbm(x * 0.009, z * 0.009, SEED, 5);
  const ridge = fbm(x * 0.024, z * 0.024, SEED + 9, 4);
  let h = -5.4 + mask * 13.2 + n * 8.6 + ridge * 3.4;
  h += Math.exp(-((x - 338) ** 2 + (z - 108) ** 2) / 2800) * 28;
  h += Math.exp(-((x - 292) ** 2 + (z - 78) ** 2) / 2100) * 38;
  h += Math.exp(-((x - 430) ** 2 + (z - 168) ** 2) / 2400) * 20;
  h += Math.exp(-((x - 198) ** 2 + (z - 198) ** 2) / 5200) * 9;
  h -= Math.exp(-((x - 372) ** 2 + (z - 492) ** 2) / 1600) * 2.2;
  return h;
}

export function heightAt(x, z) {
  let h = heightRaw(x, z);
  const rd = roadDistance(x, z);
  if (rd < 9) {
    const t = Math.min(1, rd / 9);
    const roadH = Math.max(h, SEA + 0.85);
    h = h * (0.28 + 0.72 * t) + roadH * (1 - t) * 0.72;
  }
  for (const lm of LANDMARKS) {
    const d = Math.hypot(x - lm.x, z - lm.z);
    if (d < lm.r) {
      const pad = Math.max(heightRaw(lm.x, lm.z), SEA + 1.35);
      const t = 1 - Math.min(1, Math.max(0, (d - lm.r * 0.32) / (lm.r * 0.68)));
      h = h * (1 - t) + pad * t;
    }
  }
  return h;
}

export function moistureAt(x, z) {
  return fbm(x * 0.015, z * 0.015, SEED + 41, 4);
}

function closestOnSegment(px, pz, ax, az, bx, bz) {
  const vx = bx - ax;
  const vz = bz - az;
  const len2 = vx * vx + vz * vz || 1;
  let t = ((px - ax) * vx + (pz - az) * vz) / len2;
  t = Math.max(0, Math.min(1, t));
  const x = ax + vx * t;
  const z = az + vz * t;
  return { x, z, t, d: Math.hypot(px - x, pz - z) };
}

export function roadDistance(x, z) {
  let best = 1e9;
  for (const [a, b] of ROADS) {
    const A = byId[a];
    const B = byId[b];
    const hit = closestOnSegment(x, z, A.x, A.z, B.x, B.z);
    if (hit.d < best) best = hit.d;
  }
  return best;
}

export function biomeAt(x, z) {
  const h = heightAt(x, z);
  if (h < SEA + 0.05) return 'water';
  if (roadDistance(x, z) < 3.8) return 'road';
  if (Math.hypot(x - 530, z - 300) < 42) return 'neon';
  if (Math.hypot(x - 400, z - 530) < 40) return 'palace';
  if (Math.hypot(x - 118, z - 300) < 70) return 'desert';
  if (h > 32 || Math.hypot(x - 292, z - 78) < 48) return 'snow';
  if (Math.hypot(x - 430, z - 168) < 46 && h > 11) return 'volcano';
  if (h > 19) return 'highland';
  if (h < SEA + 1.55) return 'beach';
  if (Math.hypot(x - 492, z - 248) < 88) return 'crystal';
  const m = moistureAt(x, z);
  if (m > 0.60) return 'forest';
  if (Math.hypot(x - 372, z - 492) < 48) return 'marsh';
  return 'meadow';
}

export function biomeColor(x, z) {
  const b = biomeAt(x, z);
  const n = hash2(x | 0, z | 0, SEED);
  const h = heightAt(x, z);
  const hx = heightAt(x + 2.2, z) - heightAt(x - 2.2, z);
  const hz = heightAt(x, z + 2.2) - heightAt(x, z - 2.2);
  const slope = Math.min(1, Math.hypot(hx, hz) * 0.18);
  let c;
  switch (b) {
    case 'water': c = [0.08, 0.38, 0.52]; break;
    case 'beach': c = [0.96, 0.86, 0.58]; break;
    case 'road': c = [0.62, 0.46, 0.28]; break;
    case 'snow': c = [0.96, 0.98, 1.0]; break;
    case 'volcano': c = [0.42, 0.16, 0.12]; break;
    case 'highland': c = [0.22, 0.72, 0.28]; break;
    case 'forest': c = [0.10, 0.52 + n * 0.1, 0.22]; break;
    case 'crystal': c = [0.42, 0.22, 0.72]; break;
    case 'desert': c = [0.92, 0.72, 0.28]; break;
    case 'neon': c = [0.14, 0.16, 0.32]; break;
    case 'palace': c = [0.82, 0.68, 0.36]; break;
    case 'marsh': c = [0.26, 0.50, 0.40]; break;
    default: c = [0.42 + n * 0.1, 0.68 + n * 0.04, 0.26];
  }
  const rock = [0.46, 0.40, 0.34];
  const k = slope * (b === 'snow' || b === 'beach' || b === 'road' ? 0.28 : 0.62);
  const valley = Math.max(0, 0.18 - h * 0.006);
  return [
    (c[0] * (1 - k) + rock[0] * k) * (1 - valley),
    (c[1] * (1 - k) + rock[1] * k) * (1 - valley * 0.85),
    (c[2] * (1 - k) + rock[2] * k * (h > 20 ? 1.05 : 1)) * (1 - valley * 0.7),
  ];
}

export function isBlocked(x, z) {
  if (x < 10 || z < 10 || x > WORLD - 10 || z > WORLD - 10) return true;
  return heightAt(x, z) < SEA - 0.15;
}

export function nearestRoadPoint(x, z) {
  let best = { d: 1e9, x, z };
  for (const [a, b] of ROADS) {
    const A = byId[a];
    const B = byId[b];
    const hit = closestOnSegment(x, z, A.x, A.z, B.x, B.z);
    if (hit.d < best.d) best = hit;
  }
  return best;
}

export function routeWaypoints(fromX, fromZ, toX, toZ) {
  const start = nearestRoadPoint(fromX, fromZ);
  const end = nearestRoadPoint(toX, toZ);
  const pts = [{ x: fromX, z: fromZ }];
  if (start.d < 50) pts.push({ x: start.x, z: start.z });
  for (let i = 1; i < 22; i += 1) {
    const t = i / 22;
    const x = start.x + (end.x - start.x) * t;
    const z = start.z + (end.z - start.z) * t;
    const snap = nearestRoadPoint(x, z);
    pts.push(snap.d < 24 ? { x: snap.x, z: snap.z } : { x, z });
  }
  pts.push({ x: end.x, z: end.z }, { x: toX, z: toZ });
  return pts;
}

export function buildTerrainMesh() {
  const cells = 188;
  const geo = new THREE.PlaneGeometry(WORLD, WORLD, cells, cells);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  const colors = [];
  for (let i = 0; i < pos.count; i += 1) {
    const x = pos.getX(i) + WORLD / 2;
    const z = pos.getZ(i) + WORLD / 2;
    pos.setX(i, x);
    pos.setZ(i, z);
    pos.setY(i, heightAt(x, z));
    const c = biomeColor(x, z);
    colors.push(c[0], c[1], c[2]);
  }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  const mat = new THREE.MeshStandardMaterial({
    vertexColors: true, roughness: 0.88, metalness: 0.02, flatShading: false,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.receiveShadow = true;
  mesh.castShadow = false;
  return mesh;
}

export function landmarkById(id) {
  return byId[id];
}
