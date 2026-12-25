// Hand-built landmark groups: harbor town, mills, observatory, canopy, ruins, lighthouse, forge, snow shrine.

import * as THREE from 'three';
import { LANDMARKS, heightAt, SEA } from './terrain.js';

function mat(color, extras = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.7, metalness: 0.06, ...extras });
}

function add(group, mesh, x, y, z) {
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  group.add(mesh);
  return mesh;
}

function box(w, h, d, color, extras) {
  return new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(color, extras));
}
function cyl(rt, rb, h, color, seg = 10, extras) {
  return new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat(color, extras));
}
function cone(r, h, color, seg = 8) {
  return new THREE.Mesh(new THREE.ConeGeometry(r, h, seg), mat(color));
}
function sph(r, color, extras) {
  return new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), mat(color, extras));
}

function gableRoof(w, d, color) {
  const g = new THREE.Group();
  const left = box(w * 0.62, 0.22, d + 0.5, color);
  left.rotation.z = 0.62;
  left.position.set(-w * 0.22, 0.55, 0);
  const right = box(w * 0.62, 0.22, d + 0.5, color);
  right.rotation.z = -0.62;
  right.position.set(w * 0.22, 0.55, 0);
  left.castShadow = right.castShadow = true;
  g.add(left, right);
  return g;
}

function house(wall, roof, w = 8.2, d = 7.2, h = 5.4) {
  const g = new THREE.Group();
  add(g, box(w, h, d, wall), 0, h / 2, 0);
  const top = gableRoof(w, d, roof);
  top.position.y = h;
  g.add(top);
  add(g, box(1.3, 2.2, 0.12, 0x5a3420), 0, 1.15, d / 2 + 0.04);
  add(g, box(1.1, 1.1, 0.1, 0x9ad4ea), -w * 0.28, h * 0.58, d / 2 + 0.04);
  add(g, box(1.1, 1.1, 0.1, 0x9ad4ea), w * 0.28, h * 0.58, d / 2 + 0.04);
  add(g, box(0.7, 1.4, 0.7, 0x6a4030), w * 0.28, h + 1.3, -d * 0.15);
  return g;
}

function lantern(g, x, z, y = 0) {
  add(g, cyl(0.12, 0.16, 4.4, 0x3a2a1c, 6), x, y + 2.2, z);
  const bulb = add(g, sph(0.38, 0xffe2a0, { emissive: 0xffc86a, emissiveIntensity: 0.2 }), x, y + 4.5, z);
  const glow = new THREE.PointLight(0xffd089, 0, 16, 2);
  glow.position.set(x, y + 4.5, z);
  g.add(glow);
  g.userData.lanterns = g.userData.lanterns || [];
  g.userData.lanterns.push({ bulb, glow });
}

function harborTown(g) {
  add(g, box(54, 0.28, 36, 0xd8c49a), 0, 0.12, 2);
  add(g, box(10, 0.45, 28, 0x8a6238), -4, 0.35, 28);
  add(g, box(8, 0.4, 18, 0x7a5630), 10, 0.32, 26);
  for (const z of [18, 24, 30, 36]) {
    add(g, cyl(0.28, 0.32, 2.4, 0x5a3a22, 6), -8.2, 1.1, z);
    add(g, cyl(0.28, 0.32, 2.4, 0x5a3a22, 6), 0.4, 1.1, z);
  }
  const boat = new THREE.Group();
  add(boat, box(5.4, 0.7, 1.8, 0xc45a32), 0, 0.4, 0);
  add(boat, box(2.2, 1.1, 1.4, 0xf0e2c0), -0.4, 1.15, 0);
  add(boat, cyl(0.08, 0.08, 4.2, 0xefe6d2, 6), 0.6, 2.6, 0);
  boat.position.set(8, 0.2, 38);
  g.add(boat);
  const boat2 = boat.clone();
  boat2.position.set(-12, 0.15, 36);
  boat2.rotation.y = 0.4;
  g.add(boat2);

  const plots = [
    [-16, -8, 0xf0d2a0, 0xb43a2c, 0.2],
    [-4, -10, 0xe8b48a, 0x2a6d8c, -0.1],
    [10, -8, 0xf4e0b0, 0xc45a32, 0.15],
    [-18, 4, 0xd8e4c8, 0x3d6b4a, 0.4],
    [16, 2, 0xf2c8a0, 0x8a3a58, -0.3],
    [4, 6, 0xefe0c0, 0x2f5f8a, 0.05],
  ];
  for (const [x, z, wall, roof, yaw] of plots) {
    const h = house(wall, roof);
    h.position.set(x, 0.5, z);
    h.rotation.y = yaw;
    g.add(h);
  }
  add(g, cyl(2.2, 2.5, 11, 0xe8dcc4, 8), 0, 6, -2);
  add(g, cone(3.1, 3.2, 0xb43a2c, 8), 0, 13, -2);
  add(g, box(1.4, 1.4, 0.2, 0xf4e6b0), 0, 9.2, 0.3);
  add(g, box(6.5, 0.18, 3.2, 0xf2d15a), -8, 3.4, 12);
  add(g, cyl(0.12, 0.12, 3.2, 0x5a3a22, 6), -10.6, 1.7, 12);
  add(g, cyl(0.12, 0.12, 3.2, 0x5a3a22, 6), -5.4, 1.7, 12);
  add(g, box(1.4, 1.2, 1.4, 0xc4842a), -12, 1.1, 14);
  add(g, box(1.4, 1.2, 1.4, 0xb87422), 12, 1.1, 13);
  add(g, cyl(0.7, 0.8, 1.3, 0x8a5a32, 8), 14, 1.15, 8);
  lantern(g, -14, 12);
  lantern(g, 14, 12);
  lantern(g, -2, 20);
  lantern(g, 6, 22);
}

function windmills(g) {
  add(g, cyl(16, 18, 1.2, 0x8a7a58, 10), 0, 0.4, 0);
  for (const [x, z, s] of [[-11, 3, 1], [9, -7, 1.18], [3, 11, 0.95]]) {
    add(g, cyl(2.3 * s, 2.8 * s, 3.2 * s, 0x8a8478, 8), x, 1.6 * s, z);
    add(g, cyl(1.7 * s, 2.2 * s, 12 * s, 0xf3ead6, 10), x, 8.4 * s, z);
    add(g, cone(3.3 * s, 3.2 * s, 0xb43a2c, 8), x, 16 * s, z);
    add(g, box(1.2 * s, 2.2 * s, 0.2, 0x5a3420), x, 2.2 * s, z + 2.3 * s);
    const blades = new THREE.Group();
    blades.position.set(x, 13.2 * s, z + 2.5 * s);
    blades.rotation.y = 0.85;
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.28 * s, 0.28 * s, 0.42 * s, 8), mat(0x5a4030));
    hub.rotation.x = Math.PI / 2;
    blades.add(hub);
    for (let i = 0; i < 4; i += 1) {
      const arm = new THREE.Group();
      arm.rotation.z = (i * Math.PI) / 2;
      const spar = box(0.16 * s, 8.4 * s, 0.16 * s, 0x6a4a30);
      spar.position.y = 4.3 * s;
      const cloth = box(1.55 * s, 6.6 * s, 0.06 * s, 0xf6efe0, { emissive: 0x6a5840, emissiveIntensity: 0.22 });
      cloth.position.set(0.72 * s, 4.5 * s, 0.04 * s);
      const rail = box(1.7 * s, 0.1 * s, 0.1 * s, 0x6a4a30);
      rail.position.set(0.7 * s, 7.6 * s, 0);
      const railLow = rail.clone();
      railLow.position.y = 1.5 * s;
      arm.add(spar, cloth, rail, railLow);
      blades.add(arm);
    }
    blades.userData.spin = 0.65 + s * 0.18;
    g.add(blades);
    g.userData.spinners = g.userData.spinners || [];
    g.userData.spinners.push(blades);
  }
  lantern(g, -4, -2);
  lantern(g, 6, 4);
  for (const [x, z, s] of [[-26, 18, 1.55], [22, 20, 1.45], [-28, -6, 1.35], [24, -12, 1.4], [-8, 24, 1.25]]) {
    const tree = new THREE.Group();
    tree.userData.ridgeTree = true;
    add(tree, cyl(0.32 * s, 0.42 * s, 3.1 * s, 0x6b4326, 6), 0, 1.55 * s, 0);
    add(tree, sph(2.3 * s, 0x2f9a45), 0, 3.8 * s, 0);
    add(tree, sph(1.5 * s, 0x1f7a38), 0, 5.1 * s, 0);
    tree.position.set(x, 0, z);
    g.add(tree);
  }
}

function observatory(g) {
  add(g, cyl(11, 12.5, 3.2, 0x5a5558, 12), 0, 1.6, 0);
  add(g, cyl(7.2, 7.8, 8, 0x9a94a0, 14), 0, 7.2, 0);
  const dome = add(g, sph(7.1, 0xd4a24a), 0, 12.4, 0);
  dome.scale.y = 0.72;
  add(g, box(1.6, 4.6, 6.6, 0x2a3038), 0, 13.6, 0);
  add(g, cyl(0.35, 0.45, 7, 0xc8c2b4, 8), 4.5, 14.5, 1.5).rotation.z = 0.7;
  add(g, box(8, 0.4, 3, 0x6a6460), 0, 3.4, 9);
  lantern(g, -8, 6);
}

function canopyCamp(g) {
  add(g, cyl(1.4, 1.8, 12, 0x5a3a22, 7), -9, 6, 1);
  add(g, sph(7.2, 0x1f8a3a), -9, 13.2, 1);
  add(g, cyl(1.5, 1.9, 13, 0x5a3a22, 7), 9, 6.5, 4);
  add(g, sph(7.8, 0x187a34), 9, 14.4, 4);
  add(g, cone(4.2, 3.8, 0xd4923a, 6), -1, 1.9, -8);
  add(g, cone(3.4, 3.2, 0x2f8f78, 6), 6, 1.6, -3);
  add(g, box(5, 0.3, 5, 0x8a6238), 0, 0.3, 2);
  lantern(g, 0, 4);
}

function ruins(g) {
  add(g, box(28, 1.2, 22, 0x8aa39a), 0, 0.55, 0);
  add(g, box(20, 1.0, 15, 0x7a968e), 0, 1.55, 0);
  const heights = [8.2, 6.4, 7.6, 5.2, 8.8, 6.8, 4.6, 7.2];
  let i = 0;
  for (const x of [-8, -2.6, 2.6, 8]) {
    add(g, cyl(0.75, 0.9, heights[i], 0xd5e2dc, 8), x, heights[i] / 2 + 2, -6);
    i += 1;
    add(g, cyl(0.75, 0.9, heights[i], 0xc5d4ce, 8), x, heights[i] / 2 + 2, 6);
    i += 1;
  }
  add(g, box(20, 0.7, 2.2, 0xb7cbc4), 0, 10.2, -6);
  add(g, box(12, 0.6, 10, 0xa8beb6), 0, 9.4, 0);
  add(g, cone(5.4, 3.2, 0x3d7f8c, 4), 0, 11.4, 0);
  const crystal = add(g, sph(1.7, 0x3ad0e0, { emissive: 0x1aa8c0, emissiveIntensity: 0.7 }), 0, 3.1, 0);
  crystal.scale.y = 1.6;
  lantern(g, -10, 0);
}

function beamMaterial(color, radius, length) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(color) },
      uOpacity: { value: 0 },
      uRadius: { value: radius },
      uLength: { value: length },
    },
    vertexShader: `
      varying float vAlong;
      varying float vRadial;
      varying vec3 vNormalV;
      varying vec3 vViewV;
      uniform float uLength;
      void main() {
        vAlong = clamp((position.y + uLength * 0.5) / uLength, 0.0, 1.0);
        vRadial = length(position.xz);
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vNormalV = normalize(normalMatrix * normal);
        vViewV = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      varying float vAlong;
      varying float vRadial;
      varying vec3 vNormalV;
      varying vec3 vViewV;
      uniform vec3 uColor;
      uniform float uOpacity;
      uniform float uRadius;
      uniform float uLength;
      void main() {
        float along = 1.0 - vAlong;
        float fade = pow(max(1.0 - along, 0.0), 1.7) * smoothstep(0.0, 0.04, along);
        float reach = max(uRadius * max(along, 0.05), 0.2);
        float r = clamp(vRadial / reach, 0.0, 1.4);
        float shell = 1.0 - smoothstep(0.42, 1.08, r);
        float facing = abs(dot(normalize(vNormalV), normalize(vViewV)));
        float volume = mix(0.38, 1.0, pow(facing, 0.6));
        float a = fade * shell * volume * uOpacity;
        vec3 tint = uColor * (0.7 + fade * 0.75);
        gl_FragColor = vec4(tint, a);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
}

function lighthouse(g) {
  add(g, cyl(7.2, 8.2, 2.2, 0x8a8680, 12), 0, 1.1, 0);
  add(g, cyl(3.5, 4.1, 8, 0xf4f0e8, 14), 0, 6.2, 0);
  add(g, cyl(3.3, 3.5, 3.2, 0xd23a30, 14), 0, 11.6, 0);
  add(g, cyl(3.15, 3.3, 6.4, 0xf4f0e8, 14), 0, 16.2, 0);
  add(g, cyl(3.05, 3.15, 2.6, 0xd23a30, 14), 0, 20.6, 0);
  add(g, cyl(4.1, 4.1, 0.45, 0x3a4450, 12), 0, 22.1, 0);
  const lamp = add(g, cyl(3.2, 3.2, 3.2, 0x9ee7f5, 12), 0, 23.9, 0);
  lamp.material = mat(0xb7f0fa, { emissive: 0xffe08a, emissiveIntensity: 0.45, transparent: true, opacity: 0.88 });
  add(g, cone(4.3, 2.8, 0x243044, 12), 0, 26.8, 0);
  const cottage = house(0xf0e2c4, 0x3d6b8a, 7, 6, 4.4);
  cottage.position.set(10, 0.4, 4);
  g.add(cottage);
  add(g, box(8, 0.35, 16, 0x8a6238), -2, 0.3, 14);
  const glow = new THREE.PointLight(0xffe6a0, 0.4, 56, 2);
  glow.position.set(0, 24, 0);
  g.add(glow);
  g.userData.lamp = glow;
  const beamRig = new THREE.Group();
  beamRig.position.set(0, 24, 0);
  const beamMat = beamMaterial(0xffc888, 16.5, 118);
  const coreMat = beamMaterial(0xffe2b0, 6.4, 108);
  const beam = new THREE.Mesh(new THREE.ConeGeometry(16.5, 118, 36, 1, true), beamMat);
  beam.rotation.x = -Math.PI / 2;
  beam.position.set(0, 0, 59);
  const core = new THREE.Mesh(new THREE.ConeGeometry(6.4, 108, 28, 1, true), coreMat);
  core.rotation.x = -Math.PI / 2;
  core.position.set(0, 0, 54);
  beamRig.rotation.x = -0.42;
  beamRig.add(beam, core);
  g.add(beamRig);
  g.userData.beam = beamRig;
  g.userData.beamMats = [beamMat, coreMat];
  lantern(g, 6, 10);
  lantern(g, -6, 8);
}

function forge(g) {
  add(g, cyl(11, 13, 2.4, 0x3a2420, 8), 0, 1.2, 0);
  add(g, box(12, 6.4, 9, 0x5a3028), 0, 5.4, 0);
  add(g, cone(8, 5.2, 0x2a1814, 6), 0, 11, 0);
  add(g, cyl(1.3, 1.6, 7, 0x2a201c, 8), 4.5, 10, -2);
  const lava = add(g, cyl(3.4, 3.6, 0.4, 0xff6a22, 12, { emissive: 0xff4a10, emissiveIntensity: 1.1 }), 0, 2.5, 6);
  lava.receiveShadow = false;
  const fire = add(g, sph(1.5, 0xff8a32, { emissive: 0xff5a12, emissiveIntensity: 1.3 }), 0, 3.6, 5.2);
  fire.scale.y = 1.3;
  const glow = new THREE.PointLight(0xff7a32, 1.8, 36, 2);
  glow.position.set(0, 4.2, 5);
  g.add(glow);
  g.userData.lamp = glow;
}

function snowShrine(g) {
  add(g, cyl(6, 7, 1.6, 0xdde6ee, 8), 0, 0.8, 0);
  add(g, box(4.2, 6.4, 4.2, 0xeef4fa), 0, 4.8, 0);
  add(g, cone(4.2, 3.4, 0x9ec4e0, 4), 0, 9.6, 0).rotation.y = Math.PI / 4;
  add(g, sph(0.7, 0xb8e4ff, { emissive: 0x88c8ff, emissiveIntensity: 0.5 }), 0, 6.2, 2.2);
  for (const [x, z] of [[-5, 3], [5, -2], [3, 5]]) {
    add(g, cone(0.8, 2.6, 0xd0e8f6, 5), x, 1.5, z);
  }
}

const BUILD = {
  harbor: harborTown,
  windmill: windmills,
  observatory,
  canopy: canopyCamp,
  ruins,
  lighthouse,
  forge,
  snow: snowShrine,
};

export function buildLandmarks() {
  const root = new THREE.Group();
  const lamps = [];
  const lanterns = [];
  const beams = [];
  const spinners = [];
  for (const lm of LANDMARKS) {
    const g = new THREE.Group();
    BUILD[lm.id](g);
    const y = Math.max(heightAt(lm.x, lm.z), SEA + 0.2);
    g.position.set(lm.x, y, lm.z);
    g.userData.landmark = lm;
    root.add(g);
    if (g.userData.lamp) lamps.push(g.userData.lamp);
    if (g.userData.beam) beams.push(g.userData.beam);
    if (g.userData.lanterns) lanterns.push(...g.userData.lanterns);
    if (g.userData.spinners) spinners.push(...g.userData.spinners);
  }
  const guardian = new THREE.Group();
  const core = new THREE.Mesh(
    new THREE.IcosahedronGeometry(2.4, 0),
    new THREE.MeshStandardMaterial({ color: 0xff6a28, emissive: 0xff4a10, emissiveIntensity: 0.85, roughness: 0.4 }),
  );
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(3.6, 0.22, 8, 20),
    new THREE.MeshStandardMaterial({ color: 0xffc46a, emissive: 0xff8a30, emissiveIntensity: 0.6 }),
  );
  ring.rotation.x = Math.PI / 2;
  guardian.add(core, ring);
  const gy = heightAt(338, 128) + 6;
  guardian.position.set(338, gy, 128);
  guardian.userData.baseY = gy;
  guardian.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  root.add(guardian);
  return { root, lamps, lanterns, beams, spinners, guardian };
}

export function updateLandmarks(pack, dt, night) {
  for (const s of pack.spinners) s.rotation.z += dt * (s.userData.spin || 0.8);
  for (const beam of pack.beams || []) {
    beam.rotation.y += dt * 0.45;
  }
  for (const group of pack.root.children) {
    if (!group.userData.beamMats) continue;
    group.userData.beamMats[0].uniforms.uOpacity.value = 0.04 + night * 0.38;
    group.userData.beamMats[1].uniforms.uOpacity.value = 0.06 + night * 0.5;
  }
  for (const lamp of pack.lamps) lamp.intensity = 0.45 + night * 3.2;
  for (const item of pack.lanterns) {
    item.glow.intensity = 0.25 + night * 2.1;
    item.bulb.material.emissiveIntensity = 0.25 + night * 1.6;
  }
  if (pack.guardian) {
    pack.guardian.rotation.y += dt * 0.35;
    pack.guardian.position.y = pack.guardian.userData.baseY + Math.sin(performance.now() * 0.0015) * 0.35;
  }
}
