// WebGL renderer: sky, lit meshes, water tint, GPS ribbon, day/night sun.

import {
  mat4Identity, mat4LookAt, mat4Multiply, mat4Perspective, mat4RotateY, mat4Scale, mat4Translate,
} from './math3d.js';
import { SEA, WORLD } from './world.js';

const VERT = `
attribute vec3 aPos;
attribute vec3 aNrm;
attribute vec3 aCol;
uniform mat4 uMVP;
uniform mat4 uModel;
varying vec3 vN;
varying vec3 vC;
varying vec3 vW;
void main() {
  vec4 world = uModel * vec4(aPos, 1.0);
  vW = world.xyz;
  vN = mat3(uModel) * aNrm;
  vC = aCol;
  gl_Position = uMVP * vec4(aPos, 1.0);
}
`;

const FRAG = `
precision mediump float;
varying vec3 vN;
varying vec3 vC;
varying vec3 vW;
uniform vec3 uSun;
uniform vec3 uSunCol;
uniform vec3 uAmb;
uniform vec3 uCam;
uniform float uNight;
uniform float uFog;
void main() {
  vec3 n = normalize(vN);
  float ndl = max(dot(n, normalize(uSun)), 0.0);
  vec3 lit = vC * (uAmb + uSunCol * ndl);
  float dist = length(uCam - vW);
  float fog = clamp((dist - 70.0) / 220.0, 0.0, 1.0) * uFog;
  vec3 fogCol = mix(vec3(0.62, 0.78, 0.92), vec3(0.05, 0.07, 0.14), uNight);
  gl_FragColor = vec4(mix(lit, fogCol, fog), 1.0);
}
`;

function compile(gl, type, src) {
  const sh = gl.createShader(type);
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    throw new Error(gl.getShaderInfoLog(sh) || 'shader');
  }
  return sh;
}

function upload(gl, mesh) {
  const vao = {
    pos: gl.createBuffer(),
    nrm: gl.createBuffer(),
    col: gl.createBuffer(),
    idx: gl.createBuffer(),
    count: mesh.indices.length,
  };
  gl.bindBuffer(gl.ARRAY_BUFFER, vao.pos);
  gl.bufferData(gl.ARRAY_BUFFER, mesh.positions, gl.STATIC_DRAW);
  gl.bindBuffer(gl.ARRAY_BUFFER, vao.nrm);
  gl.bufferData(gl.ARRAY_BUFFER, mesh.normals, gl.STATIC_DRAW);
  gl.bindBuffer(gl.ARRAY_BUFFER, vao.col);
  gl.bufferData(gl.ARRAY_BUFFER, mesh.colors, gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, vao.idx);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, mesh.indices, gl.STATIC_DRAW);
  return vao;
}

export function createRenderer(canvas) {
  const gl = canvas.getContext('webgl', { antialias: true, alpha: false });
  if (!gl) throw new Error('WebGL required');
  const vs = compile(gl, gl.VERTEX_SHADER, VERT);
  const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
  const prog = gl.createProgram();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    throw new Error(gl.getProgramInfoLog(prog) || 'link');
  }
  gl.getExtension('OES_element_index_uint');
  const loc = {
    aPos: gl.getAttribLocation(prog, 'aPos'),
    aNrm: gl.getAttribLocation(prog, 'aNrm'),
    aCol: gl.getAttribLocation(prog, 'aCol'),
    uMVP: gl.getUniformLocation(prog, 'uMVP'),
    uModel: gl.getUniformLocation(prog, 'uModel'),
    uSun: gl.getUniformLocation(prog, 'uSun'),
    uSunCol: gl.getUniformLocation(prog, 'uSunCol'),
    uAmb: gl.getUniformLocation(prog, 'uAmb'),
    uCam: gl.getUniformLocation(prog, 'uCam'),
    uNight: gl.getUniformLocation(prog, 'uNight'),
    uFog: gl.getUniformLocation(prog, 'uFog'),
  };
  gl.enable(gl.DEPTH_TEST);
  gl.disable(gl.CULL_FACE);

  const gpu = new Map();

  function meshGpu(key, mesh) {
    if (!gpu.has(key)) gpu.set(key, upload(gl, mesh));
    return gpu.get(key);
  }

  function drawMesh(vao, model, viewProj) {
    const mvp = mat4Multiply(viewProj, model);
    gl.uniformMatrix4fv(loc.uMVP, false, mvp);
    gl.uniformMatrix4fv(loc.uModel, false, model);
    gl.bindBuffer(gl.ARRAY_BUFFER, vao.pos);
    gl.enableVertexAttribArray(loc.aPos);
    gl.vertexAttribPointer(loc.aPos, 3, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, vao.nrm);
    gl.enableVertexAttribArray(loc.aNrm);
    gl.vertexAttribPointer(loc.aNrm, 3, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, vao.col);
    gl.enableVertexAttribArray(loc.aCol);
    gl.vertexAttribPointer(loc.aCol, 3, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, vao.idx);
    gl.drawElements(gl.TRIANGLES, vao.count, gl.UNSIGNED_INT, 0);
  }

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    const w = Math.floor(canvas.clientWidth * dpr);
    const h = Math.floor(canvas.clientHeight * dpr);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    gl.viewport(0, 0, canvas.width, canvas.height);
  }

  return {
    gl,
    resize,
    draw(scene) {
      resize();
      const night = scene.night;
      const sky = night > 0.55
        ? [0.04 + (1 - night) * 0.1, 0.06, 0.14]
        : [0.45 + (1 - night) * 0.25, 0.68, 0.92];
      gl.clearColor(sky[0], sky[1], sky[2], 1);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.useProgram(prog);

      const aspect = canvas.width / Math.max(1, canvas.height);
      const proj = mat4Perspective(scene.fov, aspect, 0.2, 700);
      const view = mat4LookAt(scene.eye, scene.target, [0, 1, 0]);
      const viewProj = mat4Multiply(proj, view);

      const sunAng = scene.time * Math.PI * 2;
      const sun = [Math.cos(sunAng), Math.sin(sunAng) * 0.85 + 0.15, 0.35];
      gl.uniform3fv(loc.uSun, sun);
      gl.uniform3fv(loc.uSunCol, night > 0.5 ? [0.45, 0.52, 0.78] : [1.0, 0.92, 0.75]);
      gl.uniform3fv(loc.uAmb, night > 0.5 ? [0.28, 0.32, 0.46] : [0.48, 0.52, 0.55]);
      gl.uniform3fv(loc.uCam, scene.eye);
      gl.uniform1f(loc.uNight, night);
      gl.uniform1f(loc.uFog, 1);

      const ident = mat4Identity();
      drawMesh(meshGpu('water', scene.water), ident, viewProj);
      drawMesh(meshGpu('terrain', scene.terrain), ident, viewProj);
      drawMesh(meshGpu('scatter', scene.scatter), ident, viewProj);
      drawMesh(meshGpu('landmarks', scene.landmarks), ident, viewProj);
      if (scene.gps) drawMesh(meshGpu('gps' + scene.gpsStamp, scene.gps), ident, viewProj);

      const actor = scene.driving ? scene.roverMesh : scene.minaMesh;
      const key = scene.driving ? 'rover' : 'mina';
      let model = mat4Translate(scene.actor.x, scene.actor.y, scene.actor.z);
      model = mat4Multiply(model, mat4RotateY(scene.actor.yaw));
      drawMesh(meshGpu(key, actor), model, viewProj);

      if (!scene.driving) {
        let rm = mat4Translate(scene.rover.x, scene.rover.y, scene.rover.z);
        rm = mat4Multiply(rm, mat4RotateY(scene.rover.yaw));
        drawMesh(meshGpu('rover', scene.roverMesh), rm, viewProj);
      } else {
        let mm = mat4Translate(scene.mina.x, scene.mina.y, scene.mina.z);
        mm = mat4Multiply(mm, mat4RotateY(scene.mina.yaw));
        mm = mat4Multiply(mm, mat4Scale(0.01, 0.01, 0.01));
        drawMesh(meshGpu('mina', scene.minaMesh), mm, viewProj);
      }
    },
  };
}

export function buildGpsMesh(points, heightAt) {
  const positions = [];
  const normals = [];
  const colors = [];
  const indices = [];
  for (let i = 0; i < points.length - 1; i += 1) {
    const a = points[i];
    const b = points[i + 1];
    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const len = Math.hypot(dx, dz) || 1;
    const px = (-dz / len) * 0.7;
    const pz = (dx / len) * 0.7;
    const y0 = Math.max(heightAt(a.x, a.z), SEA) + 0.18;
    const y1 = Math.max(heightAt(b.x, b.z), SEA) + 0.18;
    const base = positions.length / 3;
    const corners = [
      [a.x - px, y0, a.z - pz],
      [a.x + px, y0, a.z + pz],
      [b.x + px, y1, b.z + pz],
      [b.x - px, y1, b.z - pz],
    ];
    for (const c of corners) {
      positions.push(c[0], c[1], c[2]);
      normals.push(0, 1, 0);
      colors.push(1.0, 0.78, 0.12);
    }
    indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
  }
  return {
    positions: new Float32Array(positions),
    normals: new Float32Array(normals),
    colors: new Float32Array(colors),
    indices: new Uint32Array(indices),
  };
}

export { WORLD };
