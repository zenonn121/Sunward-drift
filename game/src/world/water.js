// Animated ocean: wave normals, fresnel, sun glitter, depth tint and shore foam.

import * as THREE from 'three';
import { SEA, WORLD } from './terrain.js';

const VERT = `
varying vec3 vWorld;
varying vec3 vN;
varying float vWave;
uniform float uTime;
void main() {
  vec3 p = position;
  float a = p.x * 0.045 + uTime * 0.75;
  float b = p.z * 0.038 + uTime * 0.58;
  float c = (p.x + p.z) * 0.09 + uTime * 1.15;
  float w = sin(a) * 0.28 + cos(b) * 0.18 + sin(c) * 0.07;
  float dx = cos(a) * 0.045 * 0.28 + cos(c) * 0.09 * 0.07;
  float dz = -sin(b) * 0.038 * 0.18 + cos(c) * 0.09 * 0.07;
  p.y += w;
  vWave = w;
  vWorld = (modelMatrix * vec4(p, 1.0)).xyz;
  vN = normalize(vec3(-dx, 1.0, -dz));
  gl_Position = projectionMatrix * viewMatrix * vec4(vWorld, 1.0);
}
`;

const FRAG = `
varying vec3 vWorld;
varying vec3 vN;
varying float vWave;
uniform float uTime;
uniform float uNight;
uniform vec3 uCam;
uniform vec3 uSun;
void main() {
  vec3 n = normalize(vN);
  vec3 view = normalize(uCam - vWorld);
  float fres = pow(1.0 - max(dot(n, view), 0.0), 3.0);
  float ripple = sin(vWorld.x * 0.22 + uTime * 1.7) * cos(vWorld.z * 0.19 - uTime * 1.25);
  float dist = length(uCam.xz - vWorld.xz);
  float shallowMix = smoothstep(180.0, 18.0, dist) * 0.35 + smoothstep(-0.15, 0.28, vWave) * 0.2;
  vec3 deep = mix(vec3(0.02, 0.22, 0.42), vec3(0.01, 0.035, 0.09), uNight);
  vec3 shallow = mix(vec3(0.08, 0.48, 0.58), vec3(0.04, 0.10, 0.20), uNight);
  vec3 sky = mix(vec3(0.72, 0.58, 0.38), vec3(0.12, 0.18, 0.32), uNight);
  vec3 col = mix(deep, shallow, 0.32 + shallowMix);
  col = mix(col, sky, fres * mix(0.34, 0.28, uNight));
  col += vWave * 0.05;
  vec3 halfV = normalize(normalize(uSun) + view);
  float spec = pow(max(dot(n, halfV), 0.0), 90.0);
  float glitter = pow(max(ripple, 0.0), 8.0) * spec;
  col += spec * mix(vec3(1.0, 0.92, 0.62), vec3(0.78, 0.86, 1.0), uNight) * 1.6;
  col += glitter * 0.55;
  float foam = smoothstep(0.22, 0.42, vWave) * 0.18;
  col += foam * mix(vec3(0.92, 0.96, 1.0), vec3(0.55, 0.62, 0.75), uNight);
  gl_FragColor = vec4(col, 0.94);
}
`;

export function createWater() {
  const geo = new THREE.PlaneGeometry(WORLD * 1.35, WORLD * 1.35, 112, 112);
  geo.rotateX(-Math.PI / 2);
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uNight: { value: 0 },
      uCam: { value: new THREE.Vector3() },
      uSun: { value: new THREE.Vector3(0.4, 0.8, 0.2) },
    },
    vertexShader: VERT,
    fragmentShader: FRAG,
    transparent: true,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(WORLD / 2, SEA - 0.05, WORLD / 2);
  mesh.renderOrder = -1;
  mat.depthWrite = false;
  return mesh;
}

export function updateWater(mesh, time, night, camera, sunDir) {
  mesh.material.uniforms.uTime.value = time;
  mesh.material.uniforms.uNight.value = night;
  mesh.material.uniforms.uCam.value.copy(camera.position);
  mesh.material.uniforms.uSun.value.copy(sunDir);
}
