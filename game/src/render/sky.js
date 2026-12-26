// Sky dome: day, golden hour, night, sun disc, moon and soft round stars.

import * as THREE from 'three';

const VERT = `
varying vec3 vDir;
void main() {
  vDir = position;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const FRAG = `
varying vec3 vDir;
uniform float uTime;
uniform float uAnim;
uniform float uNight;
uniform float uGolden;
uniform float uOvercast;
uniform vec3 uSun;
float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}
void main() {
  vec3 d = normalize(vDir);
  float h = d.y;
  vec3 dayTop = vec3(0.28, 0.56, 0.95);
  vec3 dayHor = vec3(0.74, 0.88, 0.98);
  vec3 goldHor = vec3(1.0, 0.62, 0.32);
  vec3 goldTop = vec3(0.38, 0.42, 0.78);
  vec3 nightTop = vec3(0.015, 0.02, 0.08);
  vec3 nightHor = vec3(0.04, 0.16, 0.22);
  vec3 top = mix(mix(dayTop, goldTop, uGolden), nightTop, uNight);
  vec3 hor = mix(mix(dayHor, goldHor, uGolden), nightHor, uNight);
  vec3 col = mix(hor, top, smoothstep(-0.02, 0.62, h));
  vec3 cloudGrey = mix(vec3(0.62, 0.68, 0.74), vec3(0.42, 0.48, 0.54), smoothstep(-0.02, 0.7, h));
  col = mix(col, cloudGrey, uOvercast * 0.78);
  float sunDot = max(dot(d, normalize(uSun)), 0.0);
  float ang = acos(clamp(sunDot, 0.0, 1.0));
  float disc = 1.0 - smoothstep(0.018, 0.026, ang);
  float rim = (1.0 - smoothstep(0.026, 0.048, ang)) * (1.0 - disc);
  float halo = exp(-ang * ang * 90.0);
  float glow = exp(-ang * 4.2);
  float sunVis = 1.0 - uOvercast * 0.82;
  col += glow * mix(vec3(0.42, 0.18, 0.04), vec3(0.04, 0.05, 0.1), uNight) * (0.55 - uNight * 0.3) * sunVis;
  col += halo * mix(vec3(1.0, 0.62, 0.18), vec3(0.7, 0.78, 1.0), uNight) * 0.72 * sunVis;
  col += rim * mix(vec3(1.0, 0.7, 0.22), vec3(0.85, 0.9, 1.0), uNight) * 0.85 * sunVis;
  col = mix(col, mix(vec3(1.0, 0.86, 0.38), vec3(0.94, 0.96, 1.0), uNight), disc * sunVis);
  vec3 moonDir = normalize(-uSun + vec3(0.12, 0.28, -0.08));
  float moon = smoothstep(0.9965, 0.9991, dot(d, moonDir));
  float moonGlow = pow(max(dot(d, moonDir), 0.0), 18.0);
  col += moon * uNight * vec3(0.92, 0.94, 1.0);
  col += moonGlow * uNight * vec3(0.12, 0.16, 0.28);
  vec2 sph = vec2(atan(d.z, d.x), asin(clamp(d.y, -1.0, 1.0)));
  vec2 grid = sph * 48.0;
  vec2 cell = floor(grid);
  vec2 local = fract(grid) - 0.5;
  float rnd = hash(cell);
  float twinkle = 0.55 + 0.45 * sin(uAnim * (1.4 + rnd * 3.0) + rnd * 12.0);
  float star = smoothstep(0.18, 0.02, length(local)) * step(0.82, rnd);
  col += star * uNight * twinkle * smoothstep(0.02, 0.22, h) * (0.55 + rnd * 0.7);
  float band = sin(d.x * 3.4 + uAnim * 0.35) * 0.5 + sin(d.z * 2.2 - uAnim * 0.22);
  float wave = smoothstep(0.18, 0.72, h) * smoothstep(0.95, 0.35, h);
  float aurora = wave * (0.45 + 0.55 * sin(band * 2.4 + d.x * 4.0));
  vec3 auroraCol = mix(vec3(0.15, 0.85, 0.62), vec3(0.55, 0.28, 0.95), 0.5 + 0.5 * sin(d.x * 2.0 + uAnim * 0.2));
  col += auroraCol * aurora * uNight * 0.42;
  float clouds = sin(d.x * 5.0 + uTime * 1.4) * sin(d.z * 4.2 - uTime * 0.8);
  col = mix(col, col + vec3(0.10, 0.08, 0.05), smoothstep(0.42, 0.92, clouds) * (1.0 - uNight) * smoothstep(0.08, 0.42, h) * 0.28);
  gl_FragColor = vec4(col, 1.0);
}
`;

export function createSky() {
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uAnim: { value: 0 },
      uNight: { value: 0 },
      uGolden: { value: 0 },
      uOvercast: { value: 0 },
      uSun: { value: new THREE.Vector3(0.3, 0.6, 0.2) },
    },
    vertexShader: VERT,
    fragmentShader: FRAG,
    side: THREE.BackSide,
    depthWrite: false,
  });
  return new THREE.Mesh(new THREE.SphereGeometry(520, 72, 48), mat);
}

export function updateSky(sky, timeOfDay, sunDir, weather = 'clear') {
  const night = timeOfDay > 0.78 || timeOfDay < 0.18 ? 1 : Math.max(0, (Math.abs(timeOfDay - 0.5) - 0.2) * 3.4);
  const golden = Math.max(0, 1 - Math.abs(timeOfDay - 0.27) * 6.2) + Math.max(0, 1 - Math.abs(timeOfDay - 0.72) * 6.2);
  sky.material.uniforms.uTime.value = timeOfDay;
  sky.material.uniforms.uAnim.value = performance.now() * 0.001;
  sky.material.uniforms.uNight.value = Math.min(1, night);
  sky.material.uniforms.uGolden.value = Math.min(1, golden) * (weather === 'clear' ? 1 : 0.25);
  sky.material.uniforms.uOvercast.value = weather === 'storm' ? 0.92 : weather === 'rain' ? 0.7 : 0;
  if (sunDir.lengthSq() > 0) sky.material.uniforms.uSun.value.copy(sunDir);
  return { night: Math.min(1, night), golden: Math.min(1, golden) };
}
