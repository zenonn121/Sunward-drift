// Sky dome shader: day, golden hour, night stars, sun disc and moon.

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
  vec3 dayTop = vec3(0.22, 0.50, 0.92);
  vec3 dayHor = vec3(0.70, 0.84, 0.96);
  vec3 goldHor = vec3(1.0, 0.58, 0.28);
  vec3 goldTop = vec3(0.42, 0.38, 0.72);
  vec3 nightTop = vec3(0.015, 0.03, 0.08);
  vec3 nightHor = vec3(0.07, 0.09, 0.18);
  vec3 top = mix(mix(dayTop, goldTop, uGolden), nightTop, uNight);
  vec3 hor = mix(mix(dayHor, goldHor, uGolden), nightHor, uNight);
  vec3 col = mix(hor, top, smoothstep(-0.04, 0.58, h));
  float sun = pow(max(dot(d, normalize(uSun)), 0.0), 220.0);
  float glow = pow(max(dot(d, normalize(uSun)), 0.0), 8.0);
  col += sun * mix(vec3(1.0, 0.92, 0.65), vec3(0.55, 0.62, 0.9), uNight);
  col += glow * mix(vec3(0.35, 0.18, 0.05), vec3(0.04, 0.05, 0.1), uNight) * (1.0 - uNight);
  vec3 moonDir = normalize(-uSun + vec3(0.15, 0.2, -0.1));
  float moon = smoothstep(0.997, 0.9992, dot(d, moonDir));
  col += moon * uNight * vec3(0.85, 0.88, 1.0);
  float stars = step(0.993, fract(sin(dot(floor(d.xy * 90.0), vec2(12.9, 78.2))) * 43758.5));
  col += stars * uNight * smoothstep(0.04, 0.35, h) * 0.9;
  float clouds = sin(d.x * 6.0 + uTime * 2.0) * sin(d.z * 5.0 - uTime);
  col = mix(col, col + vec3(0.08), smoothstep(0.35, 0.9, clouds) * (1.0 - uNight) * smoothstep(0.05, 0.4, h) * 0.35);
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
  return new THREE.Mesh(new THREE.SphereGeometry(520, 28, 18), mat);
}

export function updateSky(sky, timeOfDay, sunDir) {
  const night = timeOfDay > 0.76 || timeOfDay < 0.20 ? 1 : Math.max(0, (Math.abs(timeOfDay - 0.5) - 0.18) * 3.1);
  const golden = Math.max(0, 1 - Math.abs(timeOfDay - 0.27) * 7.5) + Math.max(0, 1 - Math.abs(timeOfDay - 0.72) * 7.5);
  sky.material.uniforms.uTime.value = timeOfDay;
  sky.material.uniforms.uNight.value = Math.min(1, night);
  sky.material.uniforms.uGolden.value = Math.min(1, golden);
  if (sunDir.lengthSq() > 0) sky.material.uniforms.uSun.value.copy(sunDir);
  return { night: Math.min(1, night), golden: Math.min(1, golden) };
}
