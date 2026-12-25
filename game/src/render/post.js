// Modest post chain: bright-pass bloom, ACES grade, saturation and vignette. HUD stays DOM.

import * as THREE from 'three';

const VERT = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

const BRIGHT = `
varying vec2 vUv;
uniform sampler2D uTex;
uniform float uCut;
void main() {
  vec3 c = texture2D(uTex, vUv).rgb;
  float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
  float w = smoothstep(uCut, uCut + 0.28, l);
  gl_FragColor = vec4(c * w, 1.0);
}
`;

const BLUR = `
varying vec2 vUv;
uniform sampler2D uTex;
uniform vec2 uDir;
void main() {
  vec3 c = texture2D(uTex, vUv).rgb * 0.227;
  c += texture2D(uTex, vUv + uDir * 1.384).rgb * 0.316;
  c += texture2D(uTex, vUv - uDir * 1.384).rgb * 0.316;
  c += texture2D(uTex, vUv + uDir * 3.230).rgb * 0.070;
  c += texture2D(uTex, vUv - uDir * 3.230).rgb * 0.070;
  gl_FragColor = vec4(c, 1.0);
}
`;

const GRADE = `
varying vec2 vUv;
uniform sampler2D uTex;
uniform sampler2D uBloom;
uniform float uBloomAmt;
uniform float uWarm;
uniform float uNight;
vec3 aces(vec3 x) {
  return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);
}
void main() {
  vec3 c = texture2D(uTex, vUv).rgb;
  vec3 b = texture2D(uBloom, vUv).rgb;
  c += b * uBloomAmt;
  c *= mix(1.34, 1.14, uNight);
  c = aces(c);
  c = pow(max(c, vec3(0.0)), vec3(0.86));
  c *= mix(vec3(1.12, 1.03, 0.9), vec3(0.90, 0.95, 1.08), uNight);
  c = mix(c, c * vec3(1.16, 1.02, 0.82), uWarm * 0.55);
  float l = dot(c, vec3(0.299, 0.587, 0.114));
  c = mix(vec3(l), c, 1.28);
  vec2 q = vUv * 2.0 - 1.0;
  float vig = smoothstep(1.45, 0.42, dot(q, q));
  c *= mix(0.84, 1.0, vig);
  gl_FragColor = vec4(c, 1.0);
}
`;

function pass(frag, uniforms) {
  return new THREE.ShaderMaterial({
    uniforms,
    vertexShader: VERT,
    fragmentShader: frag,
    depthTest: false,
    depthWrite: false,
  });
}

export function createPost(renderer) {
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), null);
  const scene = new THREE.Scene();
  scene.add(quad);
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const opts = { type: THREE.HalfFloatType, depthBuffer: true };
  return {
    renderer, quad, scene, cam,
    color: new THREE.WebGLRenderTarget(1, 1, opts),
    bright: new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, depthBuffer: false }),
    blur: new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, depthBuffer: false }),
    brightMat: pass(BRIGHT, { uTex: { value: null }, uCut: { value: 0.78 } }),
    blurMat: pass(BLUR, { uTex: { value: null }, uDir: { value: new THREE.Vector2() } }),
    gradeMat: pass(GRADE, {
      uTex: { value: null }, uBloom: { value: null },
      uBloomAmt: { value: 0.32 }, uWarm: { value: 0 }, uNight: { value: 0 },
    }),
  };
}

export function resizePost(post, w, h) {
  post.color.setSize(w, h);
  const bw = Math.max(1, w >> 1);
  const bh = Math.max(1, h >> 1);
  post.bright.setSize(bw, bh);
  post.blur.setSize(bw, bh);
}

function draw(post, mat, target) {
  post.quad.material = mat;
  post.renderer.setRenderTarget(target);
  post.renderer.render(post.scene, post.cam);
}

export function renderPost(post, scene, camera, night, golden) {
  const r = post.renderer;
  r.setRenderTarget(post.color);
  r.render(scene, camera);
  post.brightMat.uniforms.uTex.value = post.color.texture;
  post.brightMat.uniforms.uCut.value = night > 0.5 ? 0.48 : 0.78;
  draw(post, post.brightMat, post.bright);
  post.blurMat.uniforms.uTex.value = post.bright.texture;
  post.blurMat.uniforms.uDir.value.set(1 / post.bright.width, 0);
  draw(post, post.blurMat, post.blur);
  post.blurMat.uniforms.uTex.value = post.blur.texture;
  post.blurMat.uniforms.uDir.value.set(0, 1 / post.blur.height);
  draw(post, post.blurMat, post.bright);
  post.gradeMat.uniforms.uTex.value = post.color.texture;
  post.gradeMat.uniforms.uBloom.value = post.bright.texture;
  post.gradeMat.uniforms.uBloomAmt.value = night > 0.5 ? 0.6 : 0.34;
  post.gradeMat.uniforms.uWarm.value = golden;
  post.gradeMat.uniforms.uNight.value = night;
  draw(post, post.gradeMat, null);
}
