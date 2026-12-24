// Sky dome shader: day, golden hour, night stars and moon disc.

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
uniform float uNight;
uniform float uGolden;
uniform vec3 uSun;
void main() {
  vec3 d = normalize(vDir);
  float h = d.y;
  vec3 dayTop = vec3(0.28, 0.55, 0.92);
  vec3 dayHor = vec3(0.72, 0.84, 0.95);
  vec3 goldHor = vec3(0.98, 0.62, 0.32);
  vec3 nightTop = vec3(0.02, 0.04, 0.10);
  vec3 nightHor = vec3(0.08, 0.10, 0.20);
  vec3 top = mix(dayTop, nightTop, uNight);
  vec3 hor = mix(mix(dayHor, goldHor, uGolden), nightHor, uNight);
  vec3 col = mix(hor, top, smoothstep(-0.05, 0.55, h));
  float sun = pow(max(dot(d, normalize(uSun)), 0.0), 180.0);
  col += sun * mix(vec3(1.0, 0.9, 0.6), vec3(0.7, 0.8, 1.0), uNight);
  float stars = step(0.992, fract(sin(dot(d.xy * 80.0, vec2(12.9, 78.2))) * 43758.5));
  col += stars * uNight * smoothstep(0.05, 0.4, h);
  gl_FragColor = vec4(col, 1.0);
}
`;

export function createSky() {
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uNight: { value: 0 },
      uGolden: { value: 0 },
      uSun: { value: new THREE.Vector3(0.3, 0.6, 0.2) },
    },
    vertexShader: VERT,
    fragmentShader: FRAG,
    side: THREE.BackSide,
    depthWrite: false,
  });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(520, 24, 16), mat);
  return mesh;
}

export function updateSky(sky, timeOfDay, sunDir) {
  const night = timeOfDay > 0.74 || timeOfDay < 0.22 ? 1 : Math.max(0, (Math.abs(timeOfDay - 0.5) - 0.18) * 3);
  const golden = Math.max(0, 1 - Math.abs(timeOfDay - 0.28) * 8) + Math.max(0, 1 - Math.abs(timeOfDay - 0.70) * 8);
  sky.material.uniforms.uTime.value = timeOfDay;
  sky.material.uniforms.uNight.value = Math.min(1, night);
  sky.material.uniforms.uGolden.value = Math.min(1, golden);
  sky.material.uniforms.uSun.value.copy(sunDir);
  return { night: Math.min(1, night), golden: Math.min(1, golden) };
}
