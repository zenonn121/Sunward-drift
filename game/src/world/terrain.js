// Height, moisture and biome fields for the Aurelia Isles, plus the terrain mesh.

import * as THREE from 'three';
import { fbm, hash2 } from './noise.js';

export const WORLD = 640;
export const SEA = 0.0;
export const SEED = 20261224;

export const LANDMARKS = [
  { id: 'harbor', name: 'Solstice Harbor', x: 168, z: 468, r: 34, region: 'Harbor Coast' },
  { id: 'windmill', name: 'Windmill Ridge', x: 198, z: 198, r: 30, region: 'Windmill Downs' },
  { id: 'observatory', name: 'Cinderpeak Observatory', x: 338, z: 108, r: 28, region: 'Cinderpeak' },
  { id: 'canopy', name: 'Emerald Canopy', x: 492, z: 248, r: 32, region: 'Emerald Canopy' },
  { id: 'ruins', name: 'Tideglass Ruins', x: 372, z: 492, r: 30, region: 'Tideglass Shore' },
  { id: 'lighthouse', name: 'Glasswater Lighthouse', x: 528, z: 438, r: 26, region: 'Glasswater' },
  { id: 'forge', name: 'Emberkiln Forge', x: 430, z: 168, r: 28, region: 'Emberkiln' },
  { id: 'snow', name: 'Snowcrown Peak', x: 292, z: 78, r: 26, region: 'Snowcrown' },
];

export const ROADS = [
  ['harbor', 'windmill'], ['windmill', 'observatory'], ['observatory', 'snow'],
  ['observatory', 'forge'], ['forge', 'canopy'], ['canopy', 'lighthouse'],
  ['lighthouse', 'ruins'], ['ruins', 'harbor'], ['windmill', 'canopy'],
];

const byId = Object.fromEntries(LANDMARKS.map((l) => [l.id, l]));

function islandMask(x, z) {
  const main = 1 - Math.hypot((x - 330) / 250, (z - 310) / 240);
  const east = 1 - Math.hypot((x - 520) / 92, (z - 340) / 120);
  const south = 1 - Math.hypot((x - 360) / 120, (z - 500) / 78);
  const west = 1 - Math.hypot((x - 170) / 100, (z - 430) / 96);
  return Math.max(main, east * 0.96, south * 0.92, west * 0.94);
}

export function heightAt(x, z) {
  const mask = islandMask(x, z);
  const n = fbm(x * 0.011, z * 0.011, SEED, 5);
  const ridge = fbm(x * 0.028, z * 0.028, SEED + 9, 3);
  let h = -4.2 + mask * 11.5 + n * 7.4 + ridge * 2.6;
  h += Math.exp(-((x - 338) ** 2 + (z - 108) ** 2) / 3200) * 26;
  h += Math.exp(-((x - 292) ** 2 + (z - 78) ** 2) / 2400) * 34;
  h += Math.exp(-((x - 430) ** 2 + (z - 168) ** 2) / 2600) * 18;
  h += Math.exp(-((x - 198) ** 2 + (z - 198) ** 2) / 4800) * 8;
  h -= Math.exp(-((x - 372) ** 2 + (z - 492) ** 2) / 1800) * 2.6;
  const rd = roadDistance(x, z);
  if (rd < 8) h = h * (0.35 + 0.65 * Math.min(1, rd / 8)) + Math.max(h, SEA + 0.7) * (1 - Math.min(1, rd / 8)) * 0.65;
  for (const lm of LANDMARKS) {
    const d = Math.hypot(x - lm.x, z - lm.z);
    if (d < lm.r) {
      const pad = Math.max(heightRaw(lm.x, lm.z), SEA + 1.2);
      const t = 1 - Math.min(1, Math.max(0, (d - lm.r * 0.35) / (lm.r * 0.65)));
      h = h * (1 - t) + pad * t;
    }
  }
  return h;
}

function heightRaw(x, z) {
  const mask = islandMask(x, z);
  const n = fbm(x * 0.011, z * 0.011, SEED, 5);
  return -4.2 + mask * 11.5 + n * 7.4;
}

export function moistureAt(x, z) {
  return fbm(x * 0.016, z * 0.016, SEED + 41, 4);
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
  if (h < SEA + 0.08) return 'water';
  if (roadDistance(x, z) < 3.6) return 'road';
  if (h > 30) return 'snow';
  if (Math.hypot(x - 430, z - 168) < 42 && h > 12) return 'volcano';
  if (h > 18) return 'highland';
  if (h < SEA + 1.35) return 'beach';
  const m = moistureAt(x, z);
  if (Math.hypot(x - 492, z - 248) < 78 || m > 0.62) return 'forest';
  if (Math.hypot(x - 372, z - 492) < 46) return 'marsh';
  return 'meadow';
}

export function biomeColor(x, z) {
  const b = biomeAt(x, z);
  const n = hash2(x | 0, z | 0, SEED);
  switch (b) {
    case 'water': return [0.08, 0.38, 0.52];
    case 'beach': return [0.93, 0.82, 0.52];
    case 'road': return [0.46, 0.38, 0.30];
    case 'snow': return [0.90, 0.93, 0.97];
    case 'volcano': return [0.32, 0.16, 0.12];
    case 'highland': return [0.52, 0.50, 0.34];
    case 'forest': return [0.14, 0.46 + n * 0.08, 0.22];
    case 'marsh': return [0.24, 0.44, 0.36];
    default: return [0.40 + n * 0.08, 0.66, 0.28];
  }
}

export function isBlocked(x, z) {
  if (x < 10 || z < 10 || x > WORLD - 10 || z > WORLD - 10) return true;
  return heightAt(x, z) < SEA - 0.2;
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
  for (let i = 1; i < 20; i += 1) {
    const t = i / 20;
    const x = start.x + (end.x - start.x) * t;
    const z = start.z + (end.z - start.z) * t;
    const snap = nearestRoadPoint(x, z);
    pts.push(snap.d < 22 ? { x: snap.x, z: snap.z } : { x, z });
  }
  pts.push({ x: end.x, z: end.z }, { x: toX, z: toZ });
  return pts;
}

export function buildTerrainMesh() {
  const cells = 140;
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
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, metalness: 0.02, flatShading: false });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.receiveShadow = true;
  mesh.castShadow = false;
  return mesh;
}

export function landmarkById(id) {
  return byId[id];
}
