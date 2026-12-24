// Landmark architecture for the six Aurelia sites, plus the Glasswater suspension span.

import { addBox, addCone, addCylinder, addSphere, emptyMesh, finishMesh } from './meshes.js';
import { LANDMARKS, SEA, heightAt } from './world.js';

function paintHarbor(mesh, x, z, y) {
  addBox(mesh, x, y + 0.35, z + 10, 34, 0.7, 8, [0.55, 0.38, 0.22]);
  addBox(mesh, x - 12, y + 3.2, z - 4, 9, 5.6, 8, [0.90, 0.76, 0.50]);
  addBox(mesh, x + 1, y + 3.6, z - 6, 10, 6.4, 8.5, [0.82, 0.40, 0.26]);
  addBox(mesh, x + 13, y + 3.0, z - 3, 8, 5.2, 7, [0.94, 0.84, 0.55]);
  addCone(mesh, x - 12, y + 6.0, z - 4, 6.0, 3.0, [0.78, 0.22, 0.18]);
  addCone(mesh, x + 1, y + 6.8, z - 6, 6.4, 3.2, [0.16, 0.46, 0.62]);
  addBox(mesh, x - 16, y + 1.0, z + 16, 11, 1.1, 3.4, [0.35, 0.22, 0.14]);
  addBox(mesh, x + 14, y + 1.0, z + 17, 10, 1.1, 3.4, [0.35, 0.22, 0.14]);
  addCylinder(mesh, x - 4, y, z + 14, 0.4, 7.2, [0.4, 0.28, 0.16], 6);
  addBox(mesh, x - 4, y + 6.6, z + 14, 6.2, 0.14, 3.6, [0.98, 0.86, 0.32]);
  addBox(mesh, x + 8, y + 1.3, z + 15, 5.5, 1.6, 2.2, [0.18, 0.42, 0.55]);
  addBox(mesh, x - 6, y + 0.7, z + 18, 1.4, 1.2, 1.4, [0.72, 0.48, 0.18]);
  addBox(mesh, x + 3, y + 0.7, z + 19, 1.4, 1.2, 1.4, [0.72, 0.48, 0.18]);
  addBox(mesh, x + 18, y + 0.7, z + 12, 1.4, 1.2, 1.4, [0.62, 0.38, 0.16]);
}

function paintWindmill(mesh, x, z, y) {
  for (const [ox, oz, s] of [[-8, 2, 1], [6, -4, 1.15], [1, 9, 0.9]]) {
    addCylinder(mesh, x + ox, y, z + oz, 2.1 * s, 13 * s, [0.90, 0.84, 0.70], 8);
    addCone(mesh, x + ox, y + 13 * s, z + oz, 3.1 * s, 3.2 * s, [0.62, 0.22, 0.16], 8);
    addBox(mesh, x + ox, y + 12.2 * s, z + oz + 2.2 * s, 0.32, 8.2 * s, 0.22, [0.96, 0.92, 0.74]);
    addBox(mesh, x + ox, y + 12.2 * s, z + oz + 2.2 * s, 8.2 * s, 0.32, 0.22, [0.96, 0.92, 0.74]);
  }
}

function paintObservatory(mesh, x, z, y) {
  addCylinder(mesh, x, y, z, 10, 4.2, [0.32, 0.28, 0.30], 12);
  addCylinder(mesh, x, y + 4.2, z, 7.2, 7.2, [0.58, 0.55, 0.62], 12);
  addSphere(mesh, x, y + 12.4, z, 7.0, [0.86, 0.66, 0.26], 10);
  addBox(mesh, x, y + 13.4, z, 1.4, 4.4, 6.0, [0.2, 0.22, 0.28]);
  addCylinder(mesh, x + 11, y, z + 3, 0.5, 9, [0.75, 0.75, 0.80], 6);
}

function paintCanopy(mesh, x, z, y) {
  addCylinder(mesh, x - 6, y, z, 1.1, 8, [0.32, 0.22, 0.12], 7);
  addSphere(mesh, x - 6, y + 9.2, z, 5.5, [0.12, 0.55, 0.22], 8);
  addCylinder(mesh, x + 7, y, z + 4, 1.2, 9, [0.32, 0.22, 0.12], 7);
  addSphere(mesh, x + 7, y + 10.4, z + 4, 6.2, [0.10, 0.48, 0.20], 8);
  addCone(mesh, x, y, z - 6, 3.4, 3.2, [0.82, 0.55, 0.22], 6);
  addCone(mesh, x + 4, y, z - 2, 2.8, 2.8, [0.25, 0.55, 0.42], 6);
  addBox(mesh, x - 1, y + 0.4, z + 2, 3.2, 0.8, 2.2, [0.45, 0.28, 0.14]);
}

function paintTemple(mesh, x, z, y) {
  addBox(mesh, x, y + 0.5, z, 22, 1, 16, [0.55, 0.62, 0.58]);
  addBox(mesh, x, y + 1.4, z, 16, 1, 12, [0.48, 0.58, 0.55]);
  for (const ox of [-6, -2, 2, 6]) {
    addCylinder(mesh, x + ox, y + 1.8, z - 4, 0.7, 6.2, [0.72, 0.78, 0.74], 8);
    addCylinder(mesh, x + ox, y + 1.8, z + 4, 0.7, 6.2, [0.72, 0.78, 0.74], 8);
  }
  addBox(mesh, x, y + 8.2, z, 16, 0.8, 11, [0.62, 0.70, 0.66]);
  addCone(mesh, x, y + 8.6, z, 5, 3.2, [0.35, 0.55, 0.62], 4);
  addSphere(mesh, x, y + 2.4, z, 1.4, [0.25, 0.75, 0.85], 8);
}

function paintLighthouse(mesh, x, z, y) {
  addCylinder(mesh, x, y, z, 5.4, 2.8, [0.55, 0.52, 0.48], 10);
  addCylinder(mesh, x, y + 2.8, z, 3.3, 18, [0.95, 0.93, 0.88], 12);
  addCylinder(mesh, x, y + 10, z, 3.5, 1.8, [0.86, 0.22, 0.18], 12);
  addCylinder(mesh, x, y + 20.8, z, 4.0, 3.0, [0.45, 0.82, 0.92], 10);
  addCone(mesh, x, y + 23.8, z, 4.3, 2.8, [0.22, 0.28, 0.38], 10);
  addSphere(mesh, x, y + 22.2, z, 1.5, [1.0, 0.92, 0.45], 8);
}

const PAINT = {
  harbor: paintHarbor,
  windmill: paintWindmill,
  observatory: paintObservatory,
  canopy: paintCanopy,
  temple: paintTemple,
  lighthouse: paintLighthouse,
};

export function buildLandmarkMesh() {
  const mesh = emptyMesh();
  for (const lm of LANDMARKS) {
    const y = Math.max(heightAt(lm.x, lm.z), SEA + 0.2);
    PAINT[lm.kind](mesh, lm.x, lm.z, y);
  }
  // Suspension span between Canopy and Lighthouse: towers, deck, cables.
  const ax = 412;
  const az = 214;
  const bx = 438;
  const bz = 368;
  for (let i = 0; i <= 16; i += 1) {
    const t = i / 16;
    const x = ax + (bx - ax) * t;
    const z = az + (bz - az) * t;
    const y = SEA + 3.5;
    addBox(mesh, x, y, z, 4.4, 0.35, 4.4, [0.58, 0.44, 0.28]);
  }
  for (const t of [0.32, 0.68]) {
    const x = ax + (bx - ax) * t;
    const z = az + (bz - az) * t;
    addBox(mesh, x - 2.4, SEA + 8, z, 0.45, 10, 0.45, [0.75, 0.72, 0.68]);
    addBox(mesh, x + 2.4, SEA + 8, z, 0.45, 10, 0.45, [0.75, 0.72, 0.68]);
    addBox(mesh, x, SEA + 13.1, z, 5.4, 0.3, 0.3, [0.75, 0.72, 0.68]);
  }
  return finishMesh(mesh);
}

export function buildScatterMesh(props) {
  const mesh = emptyMesh();
  for (const t of props.trees) {
    addCylinder(mesh, t.x, t.y, t.z, 0.28 * t.s, 2.2 * t.s, [0.38, 0.24, 0.12], 6);
    if (t.kind === 'palmish') {
      addSphere(mesh, t.x, t.y + 2.6 * t.s, t.z, 1.7 * t.s, [0.16, 0.52, 0.22], 6);
    } else {
      addCone(mesh, t.x, t.y + 1.6 * t.s, t.z, 1.6 * t.s, 3.2 * t.s, [0.18, 0.48, 0.22], 7);
    }
  }
  for (const r of props.rocks) {
    addSphere(mesh, r.x, r.y + 0.4 * r.s, r.z, 0.7 * r.s, [0.38, 0.32, 0.30], 6);
  }
  for (const f of props.flowers) {
    const col = f.hue > 0.5 ? [0.95, 0.45, 0.55] : [0.98, 0.82, 0.25];
    addSphere(mesh, f.x, f.y + 0.25, f.z, 0.22, col, 5);
  }
  return finishMesh(mesh);
}

export function buildActorMeshes() {
  const mina = emptyMesh();
  addCylinder(mina, 0, 0, 0, 0.50, 1.45, [0.12, 0.62, 0.66], 8);
  addSphere(mina, 0, 1.78, 0, 0.42, [0.96, 0.78, 0.58], 8);
  addBox(mina, 0, 1.98, 0, 0.88, 0.22, 0.70, [0.18, 0.12, 0.10]);
  addBox(mina, 0.0, 1.08, -0.36, 0.70, 0.88, 0.16, [0.98, 0.78, 0.18]);
  addBox(mina, -0.55, 0.88, 0, 0.20, 0.88, 0.20, [0.12, 0.62, 0.66]);
  addBox(mina, 0.55, 0.88, 0, 0.20, 0.88, 0.20, [0.12, 0.62, 0.66]);
  addBox(mina, 0, 0.18, 0, 0.7, 0.18, 0.42, [0.22, 0.18, 0.28]);

  const rover = emptyMesh();
  addBox(rover, 0, 0.55, 0, 2.4, 0.55, 1.35, [0.95, 0.72, 0.18]);
  addBox(rover, -0.15, 1.05, 0, 1.3, 0.5, 1.2, [0.18, 0.55, 0.72]);
  addBox(rover, 0.1, 1.38, 0, 1.5, 0.08, 1.25, [0.25, 0.85, 0.95]);
  addSphere(rover, -0.75, 0.32, 0.72, 0.32, [0.12, 0.12, 0.14], 7);
  addSphere(rover, 0.75, 0.32, 0.72, 0.32, [0.12, 0.12, 0.14], 7);
  addSphere(rover, -0.75, 0.32, -0.72, 0.32, [0.12, 0.12, 0.14], 7);
  addSphere(rover, 0.75, 0.32, -0.72, 0.32, [0.12, 0.12, 0.14], 7);
  addBox(rover, 1.15, 0.7, 0, 0.2, 0.18, 0.7, [1.0, 0.95, 0.55]);

  return { mina: finishMesh(mina), rover: finishMesh(rover) };
}
