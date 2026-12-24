// Animated ocean with fresnel, shoreline foam and a day/night tint.

import * as THREE from 'three';
import { SEA, WORLD } from './terrain.js';

const VERT = `
varying vec3 vWorld;
varying vec3 vN;
uniform float uTime;
void main() {
  vec3 p = position;
  float w = sin(p.x * 0.04 + uTime * 0.7) * 0.22 + cos(p.z * 0.035 + uTime * 0.55) * 0.16;
  w += sin((p.x + p.z) * 0.09 + uTime * 1.1) * 0.06;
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
  float fres = pow(1.0 - max(dot(n, view), 0.0), 2.2);
  float wave = sin(vWorld.x * 0.07 + uTime) * cos(vWorld.z * 0.06 - uTime * 0.8);
  vec3 deep = mix(vec3(0.03, 0.32, 0.48), vec3(0.02, 0.07, 0.14), uNight);
  vec3 shallow = mix(vec3(0.16, 0.68, 0.72), vec3(0.07, 0.22, 0.32), uNight);
  vec3 col = mix(deep, shallow, 0.5 + wave * 0.14);
  col = mix(col, vec3(0.78, 0.90, 0.96), fres * 0.58);
  float spec = pow(max(dot(reflect(-normalize(uSun), n), view), 0.0), 56.0);
  col += spec * mix(vec3(1.0, 0.92, 0.7), vec3(0.5, 0.6, 0.9), uNight);
  float foam = smoothstep(0.42, 0.92, wave) * 0.22;
  col += foam;
  gl_FragColor = vec4(col, 0.9);
}
`;

export function createWater() {
  const geo = new THREE.PlaneGeometry(WORLD * 1.2, WORLD * 1.2, 96, 96);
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
  mesh.position.set(WORLD / 2, SEA - 0.08, WORLD / 2);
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
