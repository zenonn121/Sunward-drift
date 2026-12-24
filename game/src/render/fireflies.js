// Soft additive firefly sprites. Round glow, never square points.

import * as THREE from 'three';

function glowTexture() {
  const c = document.createElement('canvas');
  c.width = 64; c.height = 64;
  const g = c.getContext('2d');
  const grd = g.createRadialGradient(32, 32, 2, 32, 32, 30);
  grd.addColorStop(0, 'rgba(255,255,210,1)');
  grd.addColorStop(0.35, 'rgba(210,255,120,0.7)');
  grd.addColorStop(1, 'rgba(180,255,80,0)');
  g.fillStyle = grd;
  g.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

export function createFireflies(count = 48) {
  const map = glowTexture();
  const group = new THREE.Group();
  const sprites = [];
  for (let i = 0; i < count; i += 1) {
    const mat = new THREE.SpriteMaterial({
      map, color: 0xe8ff9a, transparent: true, depthWrite: false,
      blending: THREE.AdditiveBlending, opacity: 0,
    });
    const s = new THREE.Sprite(mat);
    s.scale.setScalar(0.55 + (i % 5) * 0.07);
    group.add(s);
    sprites.push(s);
  }
  return { group, sprites };
}

export function updateFireflies(pack, t, night, hero) {
  const on = night > 0.45;
  pack.group.visible = on;
  if (!on) return;
  pack.sprites.forEach((s, i) => {
    s.material.opacity = 0.45 + Math.sin(t * 3 + i) * 0.28;
    s.position.set(
      hero.x + Math.sin(t * 0.7 + i * 1.7) * (3.5 + (i % 6)),
      hero.y + 1.1 + Math.sin(t * 1.6 + i) * 1.1,
      hero.z + Math.cos(t * 0.6 + i * 1.3) * (3.5 + (i % 5)),
    );
  });
}
