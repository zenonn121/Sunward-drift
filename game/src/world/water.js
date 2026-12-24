// Animated ocean with fresnel, shoreline foam and a day/night tint.

import * as THREE from 'three';
import { SEA, WORLD } from './terrain.js';

const VERT = `
varying vec3 vWorld;
varying vec3 vN;
uniform float uTime;
void main() {
  vec3 p = position;
  float w = sin(p.x * 0.045 + uTime * 0.7) * 0.18 + cos(p.z * 0.038 + uTime * 0.55) * 0.14;
  p.y += w;
  vWorld = (modelMatrix * vec4(p, 1.0)).xyz;
  vN = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * vec4(vWorld, 1.0);
}
`;

const FRAG = `
varying vec3 vWorld;
varying vec3 vN;
uniform float uTime;
uniform float uNight;
uniform vec3 uCam;
uniform vec3 uSun;
void main() {
  vec3 n = normalize(vN);
  vec3 view = normalize(uCam - vWorld);
  float fres = pow(1.0 - max(dot(n, view), 0.0), 2.4);
  float wave = sin(vWorld.x * 0.08 + uTime) * cos(vWorld.z * 0.07 - uTime * 0.8);
  vec3 deep = mix(vec3(0.04, 0.28, 0.42), vec3(0.02, 0.08, 0.16), uNight);
  vec3 shallow = mix(vec3(0.18, 0.62, 0.68), vec3(0.08, 0.22, 0.32), uNight);
  vec3 col = mix(deep, shallow, 0.45 + wave * 0.12);
  col = mix(col, vec3(0.75, 0.88, 0.95), fres * 0.55);
  float spec = pow(max(dot(reflect(-normalize(uSun), n), view), 0.0), 48.0);
  col += spec * mix(vec3(1.0, 0.92, 0.7), vec3(0.5, 0.6, 0.9), uNight);
  float foam = smoothstep(0.55, 0.95, wave) * 0.18;
  col += foam;
  gl_FragColor = vec4(col, 0.92);
}
`;

export function createWater() {
  const geo = new THREE.PlaneGeometry(WORLD * 1.15, WORLD * 1.15, 80, 80);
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
  mesh.position.set(WORLD / 2, SEA - 0.15, WORLD / 2);
  mesh.renderOrder = -1;
  mat.depthWrite = false;
  mesh.receiveShadow = true;
  return mesh;
}

export function updateWater(mesh, time, night, camera, sunDir) {
  mesh.material.uniforms.uTime.value = time;
  mesh.material.uniforms.uNight.value = night;
  mesh.material.uniforms.uCam.value.copy(camera.position);
  mesh.material.uniforms.uSun.value.copy(sunDir);
}
