// Primitive mesh builders. Each mesh is { positions, normals, colors, indices }.

function pushTri(mesh, a, b, c, color) {
  const base = mesh.positions.length / 3;
  const ax = mesh._p[a];
  const bx = mesh._p[b];
  const cx = mesh._p[c];
  const ux = bx[0] - ax[0];
  const uy = bx[1] - ax[1];
  const uz = bx[2] - ax[2];
  const vx = cx[0] - ax[0];
  const vy = cx[1] - ax[1];
  const vz = cx[2] - ax[2];
  let nx = uy * vz - uz * vy;
  let ny = uz * vx - ux * vz;
  let nz = ux * vy - uy * vx;
  const len = Math.hypot(nx, ny, nz) || 1;
  nx /= len; ny /= len; nz /= len;
  for (const p of [ax, bx, cx]) {
    mesh.positions.push(p[0], p[1], p[2]);
    mesh.normals.push(nx, ny, nz);
    mesh.colors.push(color[0], color[1], color[2]);
  }
  mesh.indices.push(base, base + 1, base + 2);
}

export function emptyMesh() {
  return { positions: [], normals: [], colors: [], indices: [], _p: [] };
}

export function addBox(mesh, x, y, z, sx, sy, sz, color) {
  const hx = sx / 2;
  const hy = sy / 2;
  const hz = sz / 2;
  const p = [
    [x - hx, y - hy, z - hz], [x + hx, y - hy, z - hz], [x + hx, y + hy, z - hz], [x - hx, y + hy, z - hz],
    [x - hx, y - hy, z + hz], [x + hx, y - hy, z + hz], [x + hx, y + hy, z + hz], [x - hx, y + hy, z + hz],
  ];
  const faces = [
    [0, 1, 2, 3], [5, 4, 7, 6], [4, 0, 3, 7], [1, 5, 6, 2], [3, 2, 6, 7], [4, 5, 1, 0],
  ];
  for (const f of faces) {
    const i0 = mesh._p.length;
    mesh._p.push(p[f[0]], p[f[1]], p[f[2]], p[f[3]]);
    pushTri(mesh, i0, i0 + 1, i0 + 2, color);
    pushTri(mesh, i0, i0 + 2, i0 + 3, color);
  }
}

export function addCylinder(mesh, x, y, z, r, h, color, segs = 10) {
  const y0 = y;
  const y1 = y + h;
  for (let i = 0; i < segs; i += 1) {
    const a0 = (i / segs) * Math.PI * 2;
    const a1 = ((i + 1) / segs) * Math.PI * 2;
    const p0 = [x + Math.cos(a0) * r, y0, z + Math.sin(a0) * r];
    const p1 = [x + Math.cos(a1) * r, y0, z + Math.sin(a1) * r];
    const p2 = [x + Math.cos(a1) * r, y1, z + Math.sin(a1) * r];
    const p3 = [x + Math.cos(a0) * r, y1, z + Math.sin(a0) * r];
    const i0 = mesh._p.length;
    mesh._p.push(p0, p1, p2, p3);
    pushTri(mesh, i0, i0 + 1, i0 + 2, color);
    pushTri(mesh, i0, i0 + 2, i0 + 3, color);
    const c0 = mesh._p.length;
    mesh._p.push([x, y1, z], p3, p2);
    pushTri(mesh, c0, c0 + 1, c0 + 2, color);
  }
}

export function addCone(mesh, x, y, z, r, h, color, segs = 9) {
  for (let i = 0; i < segs; i += 1) {
    const a0 = (i / segs) * Math.PI * 2;
    const a1 = ((i + 1) / segs) * Math.PI * 2;
    const p0 = [x + Math.cos(a0) * r, y, z + Math.sin(a0) * r];
    const p1 = [x + Math.cos(a1) * r, y, z + Math.sin(a1) * r];
    const tip = [x, y + h, z];
    const i0 = mesh._p.length;
    mesh._p.push(p0, p1, tip);
    pushTri(mesh, i0, i0 + 1, i0 + 2, color);
  }
}

export function addSphere(mesh, x, y, z, r, color, seg = 8) {
  for (let iy = 0; iy < seg; iy += 1) {
    const v0 = iy / seg;
    const v1 = (iy + 1) / seg;
    const phi0 = v0 * Math.PI;
    const phi1 = v1 * Math.PI;
    for (let ix = 0; ix < seg; ix += 1) {
      const u0 = ix / seg;
      const u1 = (ix + 1) / seg;
      const th0 = u0 * Math.PI * 2;
      const th1 = u1 * Math.PI * 2;
      const pt = (phi, th) => [
        x + r * Math.sin(phi) * Math.cos(th),
        y + r * Math.cos(phi),
        z + r * Math.sin(phi) * Math.sin(th),
      ];
      const i0 = mesh._p.length;
      mesh._p.push(pt(phi0, th0), pt(phi0, th1), pt(phi1, th1), pt(phi1, th0));
      pushTri(mesh, i0, i0 + 1, i0 + 2, color);
      pushTri(mesh, i0, i0 + 2, i0 + 3, color);
    }
  }
}

export function finishMesh(mesh) {
  delete mesh._p;
  return {
    positions: new Float32Array(mesh.positions),
    normals: new Float32Array(mesh.normals),
    colors: new Float32Array(mesh.colors),
    indices: new Uint32Array(mesh.indices),
  };
}

export function buildWaterMesh(world, sea) {
  const mesh = emptyMesh();
  const y = sea;
  const i0 = 0;
  mesh._p.push([0, y, 0], [world, y, 0], [world, y, world], [0, y, world]);
  const color = [0.10, 0.48, 0.68];
  pushTri(mesh, 0, 1, 2, color);
  pushTri(mesh, 0, 2, 3, color);
  return finishMesh(mesh);
}

export function buildTerrainMesh(heightAt, groundColor, world, cells) {
  const mesh = emptyMesh();
  const step = world / cells;
  const grid = [];
  for (let iz = 0; iz <= cells; iz += 1) {
    const row = [];
    for (let ix = 0; ix <= cells; ix += 1) {
      const x = ix * step;
      const z = iz * step;
      row.push([x, heightAt(x, z), z, groundColor(x, z)]);
    }
    grid.push(row);
  }
  for (let iz = 0; iz < cells; iz += 1) {
    for (let ix = 0; ix < cells; ix += 1) {
      const a = grid[iz][ix];
      const b = grid[iz][ix + 1];
      const c = grid[iz + 1][ix + 1];
      const d = grid[iz + 1][ix];
      const i0 = mesh._p.length;
      mesh._p.push(a, b, c, d);
      const col = a[3];
      pushTri(mesh, i0, i0 + 1, i0 + 2, col);
      pushTri(mesh, i0, i0 + 2, i0 + 3, col);
    }
  }
  return finishMesh(mesh);
}
