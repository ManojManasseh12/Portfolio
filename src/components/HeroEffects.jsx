import { useEffect, useRef } from 'react';
import usePrefersReducedMotion from '../hooks/usePrefersReducedMotion';

const TAU = Math.PI * 2;
const MAX_DPR = 1.5;
const HALO_COUNT = 700;
const SPHERE_COUNT_DESKTOP = 4200;
const SPHERE_COUNT_NARROW = 1500;
const SHED_COUNT_DESKTOP = 160;
const SHED_COUNT_NARROW = 90;
const SHED_START = 0.8;
const SHED_WINDOW = 5.28;
const SHED_LIFE_MIN = 1.4;
const SHED_LIFE_SPAN = 0.4;
const SHED_COLORS = ['#eef8ff', '#9fc4e8', '#52dec5', '#52dec5'];
const GLINT_SPRITE_SIZE = 64;
const SPHERE_COUNT_GL_DESKTOP = 36000;
const SPHERE_COUNT_GL_NARROW = 9000;
const SHED_COUNT_GL_DESKTOP = 800;
const SHED_COUNT_GL_NARROW = 460;
const GLINT_PROBABILITY = 0.0012;
const SHED_RGB = [
  [0.933, 0.973, 1.0],
  [0.624, 0.769, 0.91],
  [0.322, 0.871, 0.773],
  [0.322, 0.871, 0.773],
];
const PARAGRAPH_MIN_OPACITY = 0.24;
const PARAGRAPH_FEATHER = 26;
const PARAGRAPH_PAD_X = 12;
const PARAGRAPH_PAD_Y = 8;
const BOTTOM_FADE_PX = 120;
const NAVY = '#0b1220';

const CALLOUTS = [
  ['REACT.JS', -1, -1],
  ['GEN AI', 1, -1],
  ['FASTAPI', -1, 1],
  ['LANGGRAPH', 1, 1],
];

const createHalo = () =>
  Array.from({ length: HALO_COUNT }, () => ({
    a: Math.random() * TAU,
    r: 1.08 + Math.random() * Math.random() * 0.6,
    s: Math.random(),
    x: 0,
    y: 0,
  }));

const createBall = (count) =>
  Array.from({ length: count }, (_, i) => {
    const y = 1 - (2 * (i + 0.5)) / count;
    const shellRoll = i % 10;
    const shell =
      shellRoll < 7
        ? 0.93 + Math.random() * 0.08
        : shellRoll < 9
          ? 0.76 + Math.random() * 0.16
          : 0.46 + Math.random() * 0.28;
    return {
      y,
      q: Math.sqrt(1 - y * y),
      a: i * 2.39996 + (Math.random() - 0.5) * 0.55,
      shell,
      s: Math.random(),
      u: Math.random() - 0.5,
      v: Math.random() - 0.5,
      glint: Math.random() < 0.03,
      phase: Math.random() * TAU,
      ox: 0,
      oy: 0,
    };
  });

const makeSeededRandom = (seed) => {
  let state = (seed >>> 0) || 1;
  return () => {
    state += 0x6d2b79f5;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const createShedSchedule = (count) =>
  Array.from({ length: count }, () => ({
    delay: 0,
    life: 0,
    y: 0,
    q: 0,
    a0: 0,
    speed: 0,
    swirl: 0,
    phaseA: 0,
    phaseB: 0,
    wobbleFreq: 0,
    wobbleAmp: 0,
    alphaBase: 0,
    size: 0,
    color: SHED_COLORS[0],
  }));

const fillShedSchedule = (schedule, cycle, count) => {
  const rng = makeSeededRandom(
    Math.imul(cycle + 1, 0x9e3779b1) ^ Math.imul(count, 0x85ebca6b),
  );
  for (let i = 0; i < count; i += 1) {
    const entry = schedule[i];
    entry.delay = SHED_START + ((i + rng()) / count) * SHED_WINDOW;
    entry.life = SHED_LIFE_MIN + rng() * SHED_LIFE_SPAN;
    entry.y = 1 - 2 * rng();
    entry.q = Math.sqrt(Math.max(0, 1 - entry.y * entry.y));
    entry.a0 = rng() * TAU;
    entry.speed = 0.14 + rng() * 0.32;
    entry.swirl = (rng() - 0.5) * 1.15;
    entry.phaseA = rng() * TAU;
    entry.phaseB = rng() * TAU;
    entry.wobbleFreq = 4 + rng() * 3;
    entry.wobbleAmp = 0.5 + rng() * 0.5;
    entry.alphaBase = 0.32 + rng() * 0.5;
    entry.size = 0.85 + rng() * 1.35;
    entry.color = SHED_COLORS[Math.floor(rng() * SHED_COLORS.length)];
  }
};

const createGlintSprite = () => {
  if (typeof document === 'undefined') return null;
  const sprite = document.createElement('canvas');
  sprite.width = GLINT_SPRITE_SIZE;
  sprite.height = GLINT_SPRITE_SIZE;
  const sg = sprite.getContext('2d');
  if (!sg) return null;
  const half = GLINT_SPRITE_SIZE * 0.5;
  const gradient = sg.createRadialGradient(half, half, 0, half, half, half);
  gradient.addColorStop(0, 'rgba(159,196,232,0.16)');
  gradient.addColorStop(0.38, 'rgba(159,196,232,0.105)');
  gradient.addColorStop(0.72, 'rgba(159,196,232,0.032)');
  gradient.addColorStop(1, 'rgba(159,196,232,0)');
  sg.fillStyle = gradient;
  sg.fillRect(0, 0, GLINT_SPRITE_SIZE, GLINT_SPRITE_SIZE);
  return sprite;
};

const GLOW_VS = `#version 300 es
precision highp float;
layout(location = 0) in vec2 aCorner;
uniform vec2 uResolution;
uniform vec2 uCenter;
uniform float uRadius;
out vec2 vLocal;
void main() {
  vec2 pos = uCenter + aCorner * uRadius;
  vec2 clip = (pos / uResolution) * 2.0 - 1.0;
  gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
  vLocal = aCorner;
}`;

const GLOW_FS = `#version 300 es
precision highp float;
in vec2 vLocal;
uniform float uDim;
out vec4 fragColor;
void main() {
  float r = length(vLocal);
  if (r > 1.0) discard;
  vec3 c0 = vec3(0.588, 0.839, 0.941);
  vec3 c1 = vec3(0.322, 0.871, 0.773);
  vec3 c2 = vec3(0.235, 0.588, 0.667);
  vec3 c3 = vec3(0.043, 0.071, 0.125);
  vec3 col;
  float a;
  if (r < 0.42) {
    float t = r / 0.42;
    col = mix(c0, c1, t);
    a = mix(0.115, 0.058, t);
  } else if (r < 0.75) {
    float t = (r - 0.42) / 0.33;
    col = mix(c1, c2, t);
    a = mix(0.058, 0.02, t);
  } else {
    float t = (r - 0.75) / 0.25;
    col = mix(c2, c3, t);
    a = mix(0.02, 0.0, t);
  }
  vec3 outCol = col * a * uDim;
  fragColor = vec4(outCol, max(outCol.r, max(outCol.g, outCol.b)));
}`;

const POINTS_VS = `#version 300 es
precision highp float;
layout(location = 0) in vec4 aBase;
layout(location = 1) in vec4 aRand;
uniform vec2 uResolution;
uniform float uDpr;
uniform float uTime;
uniform float uWave;
uniform vec2 uCenter;
uniform float uRadius;
uniform vec2 uMouse;
uniform float uMouseActive;
uniform vec4 uPara;
uniform float uAlphaScale;
uniform float uPointScale;
out vec3 vColor;
out float vAlpha;
out float vGlint;
out float vCoreRatio;
out float vDim;
out vec3 vGlintColor;
const float FEATHER = 26.0;
const float PMIN = 0.24;
float dimAt(vec2 p) {
  if (uPara.z <= uPara.x) return 1.0;
  float left = uPara.x;
  float top = uPara.y;
  float right = uPara.z;
  float bottom = uPara.w;
  if (p.x < left - FEATHER || p.x > right + FEATHER || p.y < top - FEATHER || p.y > bottom + FEATHER) {
    return 1.0;
  }
  float dx = p.x < left ? left - p.x : (p.x > right ? p.x - right : 0.0);
  float dy = p.y < top ? top - p.y : (p.y > bottom ? p.y - bottom : 0.0);
  if (dx == 0.0 && dy == 0.0) return PMIN;
  float d = sqrt(dx * dx + dy * dy);
  if (d >= FEATHER) return 1.0;
  float u = d / FEATHER;
  return PMIN + (1.0 - PMIN) * (u * u * (3.0 - 2.0 * u));
}
void main() {
  vec3 p = aBase.xyz;
  float shell = aBase.w;
  float s = aRand.x;
  float u = aRand.y;
  float v = aRand.z;
  float isGlint = aRand.w;
  float ang = uTime * 0.22;
  float ca = cos(ang);
  float sa = sin(ang);
  float x = p.x * ca - p.z * sa;
  float z = p.x * sa + p.z * ca;
  float y = p.y;
  float band = (sin(y * 9.0 + x * 5.0 + z * 3.0 - uTime * 1.4) + sin(y * 17.0 - z * 4.0 + x * 2.0 + uTime * 0.6 + s * 6.2831853) * 0.55) / 1.55;
  float lit = max(0.0, -x * 0.32 - y * 0.42 + z * 0.85);
  float hit = max(0.0, 1.0 - abs(x + y * 0.4 - uWave) * 2.6);
  float k = 1.0 + band * 0.05 + sin(uTime * 0.9) * 0.015 + hit * s * 0.5;
  float persp = 3.4 / (3.4 - z);
  vec2 pos = uCenter + vec2(x * k + u * hit * 0.55, y * k + v * hit * 0.55) * uRadius * persp;
  if (uMouseActive > 0.5) {
    vec2 md = pos - uMouse;
    float d = length(md);
    if (d < 110.0) {
      vec2 dir = vec2(md.x - md.y, md.y + md.x) / max(d, 1.0);
      pos += dir * (110.0 - d) * 0.28;
    }
  }
  float dim = dimAt(pos);
  float depthFactor = 0.34 + 0.66 * shell;
  float baseAlpha = min(0.9, (0.045 + lit * 0.62 + max(0.0, band) * 0.12 + hit * 0.2) * (z < 0.0 ? 0.4 : 1.0) * depthFactor);
  baseAlpha *= dim * uAlphaScale;
  vec3 col = vec3(0.31, 0.451, 0.596);
  if (lit > 0.7 && s > 0.6) {
    col = vec3(0.933, 0.973, 1.0);
  } else if (band > 0.34) {
    col = vec3(0.624, 0.769, 0.91);
  } else if (s > 0.8) {
    col = vec3(0.322, 0.871, 0.773);
  }
  float sizeCss = (0.95 + s * 1.45) * persp * uPointScale;
  float phase = fract(sin(s * 12.9898) * 43758.5453) * 6.2831853;
  float twinkle = 0.55 + 0.45 * sin(uTime * 1.6 + phase);
  bool showGlint = isGlint > 0.5 && z > 0.05 && twinkle > 0.35;
  vColor = col;
  vAlpha = baseAlpha;
  vDim = dim;
  vGlint = 0.0;
  vCoreRatio = 0.0;
  vGlintColor = vec3(0.624, 0.769, 0.91);
  if (showGlint) {
    float haloRadius = (4.5 + twinkle * 3.5) * persp * uPointScale;
    vGlint = twinkle;
    vCoreRatio = (0.8 + twinkle * 0.8) / (4.5 + twinkle * 3.5);
    gl_PointSize = max(2.0, haloRadius * 2.0 * uDpr);
  } else {
    gl_PointSize = max(1.0, sizeCss * uDpr);
  }
  vec2 clip = (pos / uResolution) * 2.0 - 1.0;
  gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
}`;

const POINTS_FS = `#version 300 es
precision highp float;
in vec3 vColor;
in float vAlpha;
in float vGlint;
in float vCoreRatio;
in float vDim;
in vec3 vGlintColor;
out vec4 fragColor;
void main() {
  vec2 p = gl_PointCoord - 0.5;
  float r = length(p) * 2.0;
  if (r > 1.0) discard;
  vec3 col;
  if (vGlint > 0.0) {
    float halo;
    if (r < 0.38) {
      halo = mix(0.13, 0.085, r / 0.38);
    } else if (r < 0.72) {
      halo = mix(0.085, 0.025, (r - 0.38) / 0.34);
    } else {
      halo = mix(0.025, 0.0, (r - 0.72) / 0.28);
    }
    halo *= vGlint * vDim;
    float core = 1.0 - smoothstep(vCoreRatio * 0.35, vCoreRatio, r);
    float coreA = (0.55 + vGlint * 0.45) * vDim * core;
    float grain = (1.0 - smoothstep(0.2, 1.0, r)) * vAlpha;
    col = vColor * grain + vGlintColor * halo + vec3(0.949, 0.984, 1.0) * coreA;
  } else {
    float fall = 1.0 - smoothstep(0.25, 1.0, r);
    col = vColor * (vAlpha * fall);
  }
  fragColor = vec4(col, max(col.r, max(col.g, col.b)));
}`;

const SHED_VS = `#version 300 es
precision highp float;
layout(location = 0) in vec4 aR0;
layout(location = 1) in vec4 aR1;
layout(location = 2) in vec4 aR2;
layout(location = 3) in vec3 aColor;
uniform vec2 uResolution;
uniform float uDpr;
uniform float uCycle;
uniform float uCycleT;
uniform float uShedCount;
uniform vec2 uCenter;
uniform float uRadius;
uniform vec4 uPara;
uniform float uPointScale;
out vec3 vColor;
out float vAlpha;
const float FEATHER = 26.0;
const float PMIN = 0.24;
float hash11(float p) {
  p = fract(p * 0.1031);
  p *= p + 33.33;
  p *= p + p;
  return fract(p);
}
float dimAt(vec2 p) {
  if (uPara.z <= uPara.x) return 1.0;
  float left = uPara.x;
  float top = uPara.y;
  float right = uPara.z;
  float bottom = uPara.w;
  if (p.x < left - FEATHER || p.x > right + FEATHER || p.y < top - FEATHER || p.y > bottom + FEATHER) {
    return 1.0;
  }
  float dx = p.x < left ? left - p.x : (p.x > right ? p.x - right : 0.0);
  float dy = p.y < top ? top - p.y : (p.y > bottom ? p.y - bottom : 0.0);
  if (dx == 0.0 && dy == 0.0) return PMIN;
  float d = sqrt(dx * dx + dy * dy);
  if (d >= FEATHER) return 1.0;
  float u = d / FEATHER;
  return PMIN + (1.0 - PMIN) * (u * u * (3.0 - 2.0 * u));
}
void main() {
  float id = float(gl_VertexID);
  float cyc = hash11(uCycle * 0.37 + 1.7);
  float delay = 0.8 + ((id + hash11(aR0.x * 17.0 + cyc * 11.0 + 1.3)) / uShedCount) * 5.28;
  float life = 1.4 + hash11(aR0.y * 19.0 + cyc * 7.0 + 2.1) * 0.4;
  float age = uCycleT - delay;
  if (age <= 0.0 || age >= life) {
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    gl_PointSize = 0.0;
    vAlpha = 0.0;
    vColor = aColor;
    return;
  }
  float lifeT = age / life;
  float y = hash11(aR0.z * 23.0 + cyc * 3.0 + 3.7) * 2.0 - 1.0;
  float q = sqrt(max(0.0, 1.0 - y * y));
  float a0 = hash11(aR0.w * 29.0 + cyc * 5.0 + 4.9) * 6.2831853;
  float speed = 0.38 + hash11(aR1.x * 31.0 + cyc * 13.0 + 5.3) * 0.72;
  float swirl = (hash11(aR1.y * 37.0 + cyc * 17.0 + 6.7) - 0.5) * 1.6;
  float phaseA = hash11(aR1.z * 41.0 + cyc * 19.0 + 7.1) * 6.2831853;
  float phaseB = hash11(aR1.w * 43.0 + cyc * 23.0 + 8.3) * 6.2831853;
  float wobbleFreq = 4.0 + hash11(aR2.x * 47.0 + cyc * 29.0 + 9.7) * 3.0;
  float wobbleAmp = 0.5 + hash11(aR2.y * 53.0 + cyc * 31.0 + 10.9) * 0.5;
  float alphaBase = 0.36 + hash11(aR2.z * 59.0 + cyc * 37.0 + 11.3) * 0.5;
  float size = 0.85 + hash11(aR2.w * 61.0 + cyc * 41.0 + 12.7) * 1.35;
  float spawnT = uCycle * 8.0 + delay;
  float az = a0 + spawnT * 0.22;
  float x0 = q * 1.01 * cos(az);
  float z0 = q * 1.01 * sin(az);
  float y0 = y * 1.01;
  float persp = 3.4 / (3.4 - z0);
  float spawnX = uCenter.x + x0 * uRadius * persp;
  float spawnY = uCenter.y + y0 * uRadius * persp;
  float odx = spawnX - uCenter.x;
  float ody = spawnY - uCenter.y;
  float olen = max(length(vec2(odx, ody)), 1.0);
  float olx = odx / olen;
  float oly = ody / olen;
  float vx = (olx - oly * swirl) * speed;
  float vy = (oly + olx * swirl) * speed - 0.04;
  float drift = age * (1.0 - 0.2 * lifeT);
  float wobAmp = 0.045 * (0.5 + lifeT) * wobbleAmp;
  float wobX = sin(age * wobbleFreq + phaseA) * wobAmp;
  float wobY = cos(age * wobbleFreq * 0.8 + phaseB) * wobAmp;
  vec2 pos = vec2(spawnX + (vx * drift + wobX) * uRadius, spawnY + (vy * drift + wobY - 0.045 * age * age) * uRadius);
  float dim = dimAt(pos);
  float fade = min(1.0, age / 0.1) * pow(1.0 - lifeT, 1.35);
  float frontFactor = z0 < -0.15 ? 0.6 : 1.0;
  float alpha = alphaBase * frontFactor * fade * dim * 1.15;
  if (alpha <= 0.003) {
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    gl_PointSize = 0.0;
    vAlpha = 0.0;
    vColor = aColor;
    return;
  }
  vec2 clip = (pos / uResolution) * 2.0 - 1.0;
  gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
  float sizeT = size * persp * (1.0 - 0.3 * lifeT);
  gl_PointSize = max(1.0, sizeT * 3.0 * uPointScale * uDpr);
  vAlpha = alpha;
  vColor = aColor;
}`;

const SHED_FS = `#version 300 es
precision highp float;
in vec3 vColor;
in float vAlpha;
out vec4 fragColor;
void main() {
  vec2 p = gl_PointCoord - 0.5;
  float r = length(p) * 2.0;
  if (r > 1.0) discard;
  float fall = 1.0 - smoothstep(0.2, 1.0, r);
  vec3 outCol = vColor * (vAlpha * fall);
  fragColor = vec4(outCol, max(outCol.r, max(outCol.g, outCol.b)));
}`;

const compileGlShader = (gl, type, source) => {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
};

const createGlProgram = (gl, vertexSource, fragmentSource) => {
  const vs = compileGlShader(gl, gl.VERTEX_SHADER, vertexSource);
  const fs = compileGlShader(gl, gl.FRAGMENT_SHADER, fragmentSource);
  if (!vs || !fs) {
    if (vs) gl.deleteShader(vs);
    if (fs) gl.deleteShader(fs);
    return null;
  }
  const program = gl.createProgram();
  if (!program) {
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    return null;
  }
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }
  return program;
};

const getGlUniforms = (gl, program, names) => {
  const uniforms = {};
  for (const name of names) {
    uniforms[name] = gl.getUniformLocation(program, name);
  }
  return uniforms;
};

const createGlSphereData = (count) => {
  const data = new Float32Array(count * 8);
  const rng = makeSeededRandom(0x51f15e ^ Math.imul(count, 0x9e3779b1));
  for (let i = 0; i < count; i += 1) {
    const y = 1 - (2 * (i + 0.5)) / count;
    const shellRoll = i % 10;
    const shell =
      shellRoll < 7
        ? 0.93 + rng() * 0.08
        : shellRoll < 9
          ? 0.76 + rng() * 0.16
          : 0.46 + rng() * 0.28;
    const q = Math.sqrt(Math.max(0, 1 - y * y));
    const a = i * 2.39996 + (rng() - 0.5) * 0.55;
    const s = rng();
    const u = rng() - 0.5;
    const v = rng() - 0.5;
    const glint = rng() < GLINT_PROBABILITY ? 1 : 0;
    const o = i * 8;
    data[o] = q * shell * Math.cos(a);
    data[o + 1] = y * shell;
    data[o + 2] = q * shell * Math.sin(a);
    data[o + 3] = shell;
    data[o + 4] = s;
    data[o + 5] = u;
    data[o + 6] = v;
    data[o + 7] = glint;
  }
  return data;
};

const createGlShedData = (count) => {
  const data = new Float32Array(count * 15);
  const rng = makeSeededRandom(0x5ed7a11);
  for (let i = 0; i < count; i += 1) {
    const o = i * 15;
    for (let j = 0; j < 12; j += 1) data[o + j] = rng();
    const rgb = SHED_RGB[Math.floor(rng() * SHED_RGB.length)];
    data[o + 12] = rgb[0];
    data[o + 13] = rgb[1];
    data[o + 14] = rgb[2];
  }
  return data;
};

const createGlSphere = (canvas) => {
  let gl = null;
  try {
    gl = canvas.getContext('webgl2', {
      alpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      premultipliedAlpha: true,
      preserveDrawingBuffer: true,
      powerPreference: 'high-performance',
    });
  } catch {
    gl = null;
  }
  if (!gl) return null;

  const glowProgram = createGlProgram(gl, GLOW_VS, GLOW_FS);
  const pointsProgram = createGlProgram(gl, POINTS_VS, POINTS_FS);
  const shedProgram = createGlProgram(gl, SHED_VS, SHED_FS);
  if (!glowProgram || !pointsProgram || !shedProgram) {
    if (glowProgram) gl.deleteProgram(glowProgram);
    if (pointsProgram) gl.deleteProgram(pointsProgram);
    if (shedProgram) gl.deleteProgram(shedProgram);
    return null;
  }

  const glowUniforms = getGlUniforms(gl, glowProgram, [
    'uResolution',
    'uCenter',
    'uRadius',
    'uDim',
  ]);
  const pointsUniforms = getGlUniforms(gl, pointsProgram, [
    'uResolution',
    'uDpr',
    'uTime',
    'uWave',
    'uCenter',
    'uRadius',
    'uMouse',
    'uMouseActive',
    'uPara',
    'uAlphaScale',
    'uPointScale',
  ]);
  const shedUniforms = getGlUniforms(gl, shedProgram, [
    'uResolution',
    'uDpr',
    'uCycle',
    'uCycleT',
    'uShedCount',
    'uCenter',
    'uRadius',
    'uPara',
    'uPointScale',
  ]);

  const glowVao = gl.createVertexArray();
  const glowBuffer = gl.createBuffer();
  gl.bindVertexArray(glowVao);
  gl.bindBuffer(gl.ARRAY_BUFFER, glowBuffer);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
    gl.STATIC_DRAW,
  );
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindVertexArray(null);

  const createPointGeometry = (data) => {
    const vao = gl.createVertexArray();
    const buffer = gl.createBuffer();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 32, 0);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 32, 16);
    gl.bindVertexArray(null);
    return { vao, buffer };
  };

  const pointsDesktop = createPointGeometry(
    createGlSphereData(SPHERE_COUNT_GL_DESKTOP),
  );
  const pointsNarrow = createPointGeometry(
    createGlSphereData(SPHERE_COUNT_GL_NARROW),
  );

  const shedVao = gl.createVertexArray();
  const shedBuffer = gl.createBuffer();
  gl.bindVertexArray(shedVao);
  gl.bindBuffer(gl.ARRAY_BUFFER, shedBuffer);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    createGlShedData(SHED_COUNT_GL_DESKTOP),
    gl.STATIC_DRAW,
  );
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 60, 0);
  gl.enableVertexAttribArray(1);
  gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 60, 16);
  gl.enableVertexAttribArray(2);
  gl.vertexAttribPointer(2, 4, gl.FLOAT, false, 60, 32);
  gl.enableVertexAttribArray(3);
  gl.vertexAttribPointer(3, 3, gl.FLOAT, false, 60, 48);
  gl.bindVertexArray(null);

  gl.disable(gl.DEPTH_TEST);
  gl.disable(gl.CULL_FACE);
  gl.enable(gl.BLEND);
  // Accumulate valid premultiplied color + alpha; CSS `plus-lighter` adds it
  // to the hero backdrop without making Firefox dim alpha-zero RGB.
  gl.blendFuncSeparate(gl.ONE, gl.ONE, gl.ONE, gl.ONE);
  gl.clearColor(0, 0, 0, 0);

  const draw = (
    t,
    W,
    H,
    D,
    sx,
    sy,
    rad,
    narrow,
    glowDim,
    paragraphBox,
    mx,
    my,
  ) => {
    if (gl.isContextLost()) return;
    const pixelW = Math.max(1, Math.round(W * D));
    const pixelH = Math.max(1, Math.round(H * D));
    if (canvas.width !== pixelW || canvas.height !== pixelH) {
      canvas.width = pixelW;
      canvas.height = pixelH;
    }
    gl.viewport(0, 0, pixelW, pixelH);
    gl.clear(gl.COLOR_BUFFER_BIT);

    const paraL = paragraphBox ? paragraphBox.left : 0;
    const paraT = paragraphBox ? paragraphBox.top : 0;
    const paraR = paragraphBox ? paragraphBox.right : -1;
    const paraB = paragraphBox ? paragraphBox.bottom : -1;
    const cycle = Math.floor(t / 8);
    const cycleT = t - cycle * 8;
    const wave = (cycleT / 8) * 4 - 2;
    const pointScale = Math.min(
      3,
      Math.max(0.5, rad / (narrow ? 115.2 : 202.24)),
    );

    if (glowDim > 0.01) {
      gl.useProgram(glowProgram);
      gl.uniform2f(glowUniforms.uResolution, W, H);
      gl.uniform2f(glowUniforms.uCenter, sx - rad * 0.16, sy - rad * 0.2);
      gl.uniform1f(glowUniforms.uRadius, rad * 1.26);
      gl.uniform1f(glowUniforms.uDim, glowDim);
      gl.bindVertexArray(glowVao);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    }

    gl.useProgram(pointsProgram);
    gl.uniform2f(pointsUniforms.uResolution, W, H);
    gl.uniform1f(pointsUniforms.uDpr, D);
    gl.uniform1f(pointsUniforms.uTime, t);
    gl.uniform1f(pointsUniforms.uWave, wave);
    gl.uniform2f(pointsUniforms.uCenter, sx, sy);
    gl.uniform1f(pointsUniforms.uRadius, rad);
    gl.uniform2f(pointsUniforms.uMouse, mx, my);
    gl.uniform1f(
      pointsUniforms.uMouseActive,
      mx > -900 && my > -900 ? 1 : 0,
    );
    gl.uniform4f(pointsUniforms.uPara, paraL, paraT, paraR, paraB);
    gl.uniform1f(pointsUniforms.uAlphaScale, narrow ? 0.95 : 0.85);
    gl.uniform1f(pointsUniforms.uPointScale, pointScale);
    gl.bindVertexArray(narrow ? pointsNarrow.vao : pointsDesktop.vao);
    gl.drawArrays(
      gl.POINTS,
      0,
      narrow ? SPHERE_COUNT_GL_NARROW : SPHERE_COUNT_GL_DESKTOP,
    );

    gl.useProgram(shedProgram);
    gl.uniform2f(shedUniforms.uResolution, W, H);
    gl.uniform1f(shedUniforms.uDpr, D);
    gl.uniform1f(shedUniforms.uCycle, cycle);
    gl.uniform1f(shedUniforms.uCycleT, cycleT);
    gl.uniform1f(
      shedUniforms.uShedCount,
      narrow ? SHED_COUNT_GL_NARROW : SHED_COUNT_GL_DESKTOP,
    );
    gl.uniform2f(shedUniforms.uCenter, sx, sy);
    gl.uniform1f(shedUniforms.uRadius, rad);
    gl.uniform4f(shedUniforms.uPara, paraL, paraT, paraR, paraB);
    gl.uniform1f(shedUniforms.uPointScale, pointScale);
    gl.bindVertexArray(shedVao);
    gl.drawArrays(
      gl.POINTS,
      0,
      narrow ? SHED_COUNT_GL_NARROW : SHED_COUNT_GL_DESKTOP,
    );
    gl.bindVertexArray(null);
  };

  const dispose = () => {
    gl.deleteBuffer(glowBuffer);
    gl.deleteBuffer(pointsDesktop.buffer);
    gl.deleteBuffer(pointsNarrow.buffer);
    gl.deleteBuffer(shedBuffer);
    gl.deleteVertexArray(glowVao);
    gl.deleteVertexArray(pointsDesktop.vao);
    gl.deleteVertexArray(pointsNarrow.vao);
    gl.deleteVertexArray(shedVao);
    gl.deleteProgram(glowProgram);
    gl.deleteProgram(pointsProgram);
    gl.deleteProgram(shedProgram);
  };

  return { gl, draw, dispose };
};

// Layout box relative to the hero section, ignoring CSS transforms (AOS,
// float, parallax) so the heading anchor stays put while the typewriter runs.
const getLayoutBox = (element, root) => {
  if (!element || !root) return null;
  let x = 0;
  let y = 0;
  let node = element;
  while (node && node !== root) {
    x += node.offsetLeft;
    y += node.offsetTop;
    node = node.offsetParent;
  }
  if (node !== root) return null;
  return {
    x,
    y,
    width: element.offsetWidth,
    height: element.offsetHeight,
  };
};

const smoothstep = (value) => value * value * (3 - 2 * value);

/**
 * Full-hero Canvas 2D effects matching hero-cursor-particles.html:
 * dot floor, shaded particle sphere behind the heading, portrait halo,
 * and drawing callout lines around the real portrait.
 * Decorative only; DOM text, buttons, and portrait stay above the canvas.
 */
const HeroEffects = ({
  ready = false,
  paused = false,
  headingRef,
  paragraphRef,
  photoRef,
}) => {
  const canvasRef = useRef(null);
  const glCanvasRef = useRef(null);
  const pausedRef = useRef(paused);
  const controllerRef = useRef(null);
  const prefersReducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    pausedRef.current = paused;
    controllerRef.current?.setPaused(paused);
  }, [paused]);

  useEffect(() => {
    if (!ready) return undefined;

    const canvas = canvasRef.current;
    if (!canvas || typeof window === 'undefined') return undefined;

    let g = null;
    try {
      g = canvas.getContext('2d');
    } catch {
      g = null;
    }
    if (!g) return undefined;

    const root =
      canvas.closest('section') || canvas.offsetParent || canvas.parentElement;
    if (!root) return undefined;

    const glCanvas = glCanvasRef.current;
    let webgl = glCanvas ? createGlSphere(glCanvas) : null;
    let webglActive = Boolean(webgl);
    if (glCanvas) {
      if (webglActive) {
        glCanvas.style.display = 'block';
        glCanvas.dataset.heroSphereGl = 'active';
        canvas.dataset.heroSphereRenderer = 'webgl';
      } else {
        glCanvas.style.display = 'none';
        glCanvas.dataset.heroSphereGl = 'unavailable';
        canvas.dataset.heroSphereRenderer = 'canvas2d';
      }
    } else {
      canvas.dataset.heroSphereRenderer = 'canvas2d';
    }

    const halo = createHalo();
    const ballDesktop = createBall(SPHERE_COUNT_DESKTOP);
    const ballNarrow = createBall(SPHERE_COUNT_NARROW);
    const shedDesktop = createShedSchedule(SHED_COUNT_DESKTOP);
    const shedNarrow = createShedSchedule(SHED_COUNT_NARROW);
    const glintSprite = createGlintSprite();

    let disposed = false;
    let raf = 0;
    let lastTimestamp = 0;
    let elapsed = 0;
    let pausedInternal = pausedRef.current;
    let lastWidth = 0;
    let lastHeight = 0;
    let mx = -999;
    let my = -999;
    let headingAnchor = { valid: false, x: 0, y: 0 };
    let paragraphBox = null;
    let stillFrameKey = '';
    let shedCycle = -1;
    let shedVariant = -1;

    const still = prefersReducedMotion;

    const updateLayout = () => {
      const headingBox = getLayoutBox(headingRef?.current, root);
      if (headingBox && headingBox.width > 0 && headingBox.height > 0) {
        headingAnchor = {
          valid: true,
          x: headingBox.x + headingBox.width * 0.5,
          y: headingBox.y + headingBox.height * 0.5,
        };
      } else {
        headingAnchor = { valid: false, x: 0, y: 0 };
      }

      const paragraph = getLayoutBox(paragraphRef?.current, root);
      if (
        paragraph &&
        paragraph.width > 0 &&
        paragraph.height > 0
      ) {
        paragraphBox = {
          left: paragraph.x - PARAGRAPH_PAD_X,
          top: paragraph.y - PARAGRAPH_PAD_Y,
          right: paragraph.x + paragraph.width + PARAGRAPH_PAD_X,
          bottom: paragraph.y + paragraph.height + PARAGRAPH_PAD_Y,
        };
      } else {
        paragraphBox = null;
      }
    };

    // Softly dim particles under the paragraph so the copy stays readable.
    const dimAt = (px, py) => {
      if (!paragraphBox) return 1;
      const { left, top, right, bottom } = paragraphBox;
      if (
        px < left - PARAGRAPH_FEATHER ||
        px > right + PARAGRAPH_FEATHER ||
        py < top - PARAGRAPH_FEATHER ||
        py > bottom + PARAGRAPH_FEATHER
      ) {
        return 1;
      }
      const dx = px < left ? left - px : px > right ? px - right : 0;
      const dy = py < top ? top - py : py > bottom ? py - bottom : 0;
      if (dx === 0 && dy === 0) return PARAGRAPH_MIN_OPACITY;
      const distance = Math.sqrt(dx * dx + dy * dy);
      if (distance >= PARAGRAPH_FEATHER) return 1;
      return (
        PARAGRAPH_MIN_OPACITY +
        (1 - PARAGRAPH_MIN_OPACITY) * smoothstep(distance / PARAGRAPH_FEATHER)
      );
    };

    const getPhotoCircle = () => {
      const photo = photoRef?.current;
      if (!photo) return null;
      const rect = photo.getBoundingClientRect();
      if (!rect.width || !rect.height) return null;
      const canvasRect = canvas.getBoundingClientRect();
      const r = Math.min(rect.width, rect.height) * 0.5;
      if (r <= 0) return null;
      return {
        cx: rect.left + rect.width * 0.5 - canvasRect.left,
        cy: rect.top + rect.height * 0.5 - canvasRect.top,
        r,
      };
    };

    const render = (t) => {
      const W = canvas.clientWidth;
      const H = canvas.clientHeight;
      if (!W || !H) return;

      const D = Math.min(window.devicePixelRatio || 1, MAX_DPR);
      if (
        canvas.width !== Math.round(W * D) ||
        canvas.height !== Math.round(H * D)
      ) {
        canvas.width = Math.round(W * D);
        canvas.height = Math.round(H * D);
      }

      if (W !== lastWidth || H !== lastHeight) {
        lastWidth = W;
        lastHeight = H;
        updateLayout();
      }

      const photo = getPhotoCircle();

      g.setTransform(D, 0, 0, D, 0, 0);
      g.clearRect(0, 0, W, H);
      g.fillStyle = '#52dec5';
      g.strokeStyle = '#52dec5';

      // Dot floor
      for (let z = 0; z < 24; z += 1) {
        for (let x = -34; x <= 34; x += 1) {
          const q = 1 / (1 + (23 - z) * 0.1);
          const px = W * 0.5 + x * W * 0.034 * q;
          const by = H * 0.72 + H * 0.3 * q;
          const near = Math.max(
            0,
            1 - Math.hypot(px - mx, by - my) / 150
          );
          const h =
            (Math.sin(x * 0.3 + t * 1.3) + Math.cos(z * 0.4 + t)) * 8 +
            near * 34;
          g.globalAlpha = q * 0.55 * dimAt(px, by - h * q);
          g.fillRect(px, by - h * q, 2.4 * q, 2.4 * q);
        }
      }

      // Shaded particle sphere behind the heading
      {
        const narrow = W < 760;
        const sx = headingAnchor.valid
          ? headingAnchor.x
          : narrow
            ? W * 0.5
            : W * 0.27;
        const syBase = headingAnchor.valid
          ? headingAnchor.y
          : narrow
            ? H * 0.24
            : H * 0.34;
        const rad = narrow ? W * 0.32 : Math.min(W * 0.158, H * 0.30);
        const sy = syBase - rad * 0.08;
        if (webglActive && webgl) {
          const glowDim = dimAt(sx - rad * 0.16, sy - rad * 0.2);
          webgl.draw(
            t,
            W,
            H,
            D,
            sx,
            sy,
            rad,
            narrow,
            glowDim,
            paragraphBox,
            mx,
            my,
          );
        } else {
        const cycleT = t % 8;
        const wave = (cycleT / 8) * 4 - 2;
        const cycle = Math.floor(t / 8);
        const ball = narrow ? ballNarrow : ballDesktop;
        const shed = narrow ? shedNarrow : shedDesktop;
        const shedCount = narrow ? SHED_COUNT_NARROW : SHED_COUNT_DESKTOP;
        const variant = narrow ? 1 : 0;
        if (cycle !== shedCycle || variant !== shedVariant) {
          shedCycle = cycle;
          shedVariant = variant;
          fillShedSchedule(shed, cycle, shedCount);
        }

        g.globalCompositeOperation = 'lighter';
        g.globalAlpha = 1;
        g.fillStyle = '#52dec5';

        // Soft core glow so the sphere reads as a lit volume rather than a rim.
        const glowX = sx - rad * 0.16;
        const glowY = sy - rad * 0.2;
        const glowR = rad * 1.26;
        const glowDim = dimAt(glowX, glowY);
        if (glowDim > 0.01) {
          const glow = g.createRadialGradient(
            glowX,
            glowY,
            0,
            glowX,
            glowY,
            glowR,
          );
          glow.addColorStop(0, 'rgba(150,214,240,0.115)');
          glow.addColorStop(0.42, 'rgba(82,222,197,0.058)');
          glow.addColorStop(0.75, 'rgba(60,150,170,0.02)');
          glow.addColorStop(1, 'rgba(11,18,32,0)');
          g.globalAlpha = glowDim;
          g.fillStyle = glow;
          g.beginPath();
          g.arc(glowX, glowY, glowR, 0, TAU);
          g.fill();
        }

        for (const p of ball) {
          const a = p.a + t * 0.22;
          const x = p.q * p.shell * Math.cos(a);
          const z = p.q * p.shell * Math.sin(a);
          const y = p.y * p.shell;
          const band =
            (Math.sin(y * 9 + x * 5 + z * 3 - t * 1.4) +
              Math.sin(y * 17 - z * 4 + x * 2 + t * 0.6 + p.s * TAU) * 0.55) /
            1.55;
          const lit = Math.max(0, -x * 0.32 - y * 0.42 + z * 0.85);
          const hit = Math.max(0, 1 - Math.abs(x + y * 0.4 - wave) * 2.6);
          const k =
            1 +
            band * 0.05 +
            Math.sin(t * 0.9) * 0.015 +
            hit * p.s * 0.5;
          const perspective = 3.4 / (3.4 - z);
          const px = sx + (x * k + p.u * hit * 0.55) * rad * perspective;
          const py = sy + (y * k + p.v * hit * 0.55) * rad * perspective;
          const dx = px + p.ox - mx;
          const dy = py + p.oy - my;
          const d = Math.hypot(dx, dy) || 1;
          if (d < 110) {
            p.ox += (dx - dy) / d * (110 - d) * 0.06;
            p.oy += (dy + dx) / d * (110 - d) * 0.06;
          }
          p.ox *= 0.92;
          p.oy *= 0.92;
          const depthFactor = 0.34 + 0.66 * p.shell;
          const drawX = px + p.ox;
          const drawY = py + p.oy;
          const dim = dimAt(drawX, drawY);
          g.globalAlpha =
            Math.min(
              0.9,
              (0.045 + lit * 0.62 + Math.max(0, band) * 0.12 + hit * 0.2) *
                (z < 0 ? 0.4 : 1) *
                depthFactor,
            ) * dim;
          g.fillStyle =
            lit > 0.7 && p.s > 0.6
              ? '#eef8ff'
              : band > 0.34
                ? '#9fc4e8'
                : p.s > 0.8
                  ? '#52dec5'
                  : '#4f7398';
          const size = (0.65 + p.s * 1.55) * perspective;
          g.fillRect(drawX, drawY, size, size);

          if (p.glint && z > 0.05) {
            const twinkle = 0.55 + 0.45 * Math.sin(t * 1.6 + p.phase);
            if (twinkle > 0.35) {
              const haloRadius = (5 + twinkle * 4) * perspective;
              if (glintSprite) {
                g.globalAlpha = twinkle * dim;
                g.drawImage(
                  glintSprite,
                  drawX - haloRadius,
                  drawY - haloRadius,
                  haloRadius * 2,
                  haloRadius * 2,
                );
              } else {
                g.fillStyle = '#9fc4e8';
                g.globalAlpha = 0.16 * twinkle * dim;
                g.beginPath();
                g.arc(drawX, drawY, haloRadius, 0, TAU);
                g.fill();
              }
              g.fillStyle = '#f2fbff';
              g.globalAlpha = (0.55 + twinkle * 0.45) * dim;
              g.beginPath();
              g.arc(drawX, drawY, (0.9 + twinkle * 0.9) * perspective, 0, TAU);
              g.fill();
            }
          }
        }

        // Real dissipation: particles peel off the sphere through the 8s wave.
        for (let i = 0; i < shedCount; i += 1) {
          const entry = shed[i];
          const age = cycleT - entry.delay;
          if (age <= 0 || age >= entry.life) continue;
          const lifeT = age / entry.life;

          const spawnT = cycle * 8 + entry.delay;
          const azimuth = entry.a0 + spawnT * 0.22;
          const sxv = entry.q * 1.01;
          const x0 = sxv * Math.cos(azimuth);
          const z0 = sxv * Math.sin(azimuth);
          const y0 = entry.y * 1.01;
          const perspective = 3.4 / (3.4 - z0);
          const spawnX = sx + x0 * rad * perspective;
          const spawnY = sy + y0 * rad * perspective;

          const odx = spawnX - sx;
          const ody = spawnY - sy;
          const olen = Math.hypot(odx, ody) || 1;
          const olx = odx / olen;
          const oly = ody / olen;
          const vx = (olx - oly * entry.swirl) * entry.speed;
          const vy = (oly + olx * entry.swirl) * entry.speed - 0.04;

          const drift = age * (1 - 0.2 * lifeT);
          const wobbleAmp = 0.045 * (0.5 + lifeT) * entry.wobbleAmp;
          const wobbleX =
            Math.sin(age * entry.wobbleFreq + entry.phaseA) * wobbleAmp;
          const wobbleY =
            Math.cos(age * entry.wobbleFreq * 0.8 + entry.phaseB) * wobbleAmp;

          const px = spawnX + (vx * drift + wobbleX) * rad;
          const py =
            spawnY + (vy * drift + wobbleY - 0.045 * age * age) * rad;
          if (px < -24 || px > W + 24 || py < -24 || py > H + 24) continue;

          const fade = Math.min(1, age / 0.1) * Math.pow(1 - lifeT, 1.35);
          const frontFactor = z0 < -0.15 ? 0.55 : 1;
          const alpha = entry.alphaBase * frontFactor * fade * dimAt(px, py);
          if (alpha <= 0.003) continue;
          g.globalAlpha = alpha;
          g.fillStyle = entry.color;
          const size = entry.size * perspective * (1 - 0.3 * lifeT);
          g.fillRect(px - size * 0.5, py - size * 0.5, size, size);
        }

        g.globalCompositeOperation = 'source-over';
        g.fillStyle = '#52dec5';
        g.globalAlpha = 1;
        }
      }

      const showHalo = W >= 768 && photo;

      g.globalCompositeOperation = 'lighter';

      // Portrait halo
      if (showHalo) {
        const { cx, cy, r } = photo;
        for (const p of halo) {
          const a = p.a + t * (0.05 + p.s * 0.08);
          const x = cx + Math.cos(a) * r * p.r;
          const y = cy + Math.sin(a) * r * p.r;
          const dx = x + p.x - mx;
          const dy = y + p.y - my;
          const d = Math.hypot(dx, dy) || 1;
          if (d < 90) {
            p.x += (dx / d) * (90 - d) * 0.09;
            p.y += (dy / d) * (90 - d) * 0.09;
          }
          p.x *= 0.93;
          p.y *= 0.93;
          g.globalAlpha =
            (0.15 + p.s * p.s * 0.7) * dimAt(x + p.x, y + p.y);
          g.fillRect(x + p.x, y + p.y, 0.7 + p.s * 2, 0.7 + p.s * 2);
        }
      }

      g.fillStyle = '#52dec5';
      g.globalCompositeOperation = 'source-over';
      g.globalAlpha = 1;

      // The real DOM portrait sits above this canvas; callouts follow its rect.
      g.fillStyle = '#52dec5';
      g.strokeStyle = '#52dec5';
      g.globalAlpha = 1;
      g.font = '12px ui-monospace,monospace';

      if (W >= 1024 && photo) {
        const { cx, cy, r } = photo;
        CALLOUTS.forEach(([label, dirX, dirY], i) => {
          const k = Math.max(0, Math.min(1, (t - 0.6 - i * 0.3) / 0.8));
          if (!k) return;
          const x1 = cx + dirX * r * 0.72;
          const y1 = cy + dirY * r * 0.7;
          const x2 = cx + dirX * r * 1.15;
          const y2 = cy + dirY * r * 1.12;
          const x3raw = x2 + dirX * Math.min(70, W * 0.07);
          const x3 = Math.max(8, Math.min(W - 8, x3raw));
          const a = Math.min(1, k * 2);
          const b = Math.max(0, k * 2 - 1);
          g.globalAlpha = 0.85;
          g.beginPath();
          g.moveTo(x1, y1);
          g.lineTo(x1 + (x2 - x1) * a, y1 + (y2 - y1) * a);
          if (b) g.lineTo(x2 + (x3 - x2) * b, y2);
          g.stroke();
          g.fillRect(x1 - 2, y1 - 2, 4, 4);
          g.globalAlpha = b;
          g.textAlign = dirX < 0 ? 'left' : 'right';
          g.fillText(label, x3, y2 - 7);
        });
      }

      // Fade the bottom edge into the next section's navy so the dot floor
      // settles into the page instead of being cut off at the section seam.
      const fadeStart = Math.max(0, H - BOTTOM_FADE_PX);
      const fadeHeight = H - fadeStart;
      if (fadeHeight > 0) {
        const fade = g.createLinearGradient(0, fadeStart, 0, H);
        fade.addColorStop(0, 'rgba(11, 18, 32, 0)');
        fade.addColorStop(1, NAVY);
        g.globalCompositeOperation = 'source-over';
        g.globalAlpha = 1;
        g.fillStyle = fade;
        g.fillRect(0, fadeStart, W, fadeHeight);
      }

      g.globalAlpha = 1;
    };

    const handlePointerMove = (event) => {
      if (disposed || pausedInternal) return;
      if (event.pointerType !== 'mouse') return;
      const rect = canvas.getBoundingClientRect();
      mx = event.clientX - rect.left;
      my = event.clientY - rect.top;
    };

    const tick = (now) => {
      raf = 0;
      if (disposed || pausedInternal) return;
      if (!lastTimestamp) lastTimestamp = now;
      const dt = Math.min(Math.max(0, (now - lastTimestamp) / 1000), 0.1);
      lastTimestamp = now;
      elapsed += dt;
      render(elapsed);
      if (!disposed && !pausedInternal) {
        raf = window.requestAnimationFrame(tick);
      }
    };

    const start = () => {
      if (disposed || pausedInternal || raf) return;
      if (still) {
        render(5);
        return;
      }
      lastTimestamp = 0;
      raf = window.requestAnimationFrame(tick);
    };

    const stop = () => {
      if (raf) window.cancelAnimationFrame(raf);
      raf = 0;
      lastTimestamp = 0;
    };

    const setPaused = (next) => {
      if (disposed) return;
      if (next) {
        pausedInternal = true;
        stop();
      } else if (pausedInternal) {
        pausedInternal = false;
        lastTimestamp = 0;
        start();
      }
    };

    const getStillFrameKey = () => {
      const W = canvas.clientWidth;
      const H = canvas.clientHeight;
      const D = Math.min(window.devicePixelRatio || 1, MAX_DPR);
      const headingKey = headingAnchor.valid
        ? `${headingAnchor.x.toFixed(2)},${headingAnchor.y.toFixed(2)}`
        : 'none';
      const paragraphKey = paragraphBox
        ? `${paragraphBox.left.toFixed(2)},${paragraphBox.top.toFixed(2)},${paragraphBox.right.toFixed(2)},${paragraphBox.bottom.toFixed(2)}`
        : 'none';
      return `${W}|${H}|${D}|${headingKey}|${paragraphKey}`;
    };

    const renderStill = () => {
      const key = getStillFrameKey();
      if (key === stillFrameKey) return;
      stillFrameKey = key;
      render(5);
    };

    const handleLayoutChange = () => {
      if (disposed) return;
      updateLayout();
      if (still) renderStill();
    };

    const handleFontsReady = () => {
      if (disposed) return;
      updateLayout();
      if (still) renderStill();
    };

    const handleContextLost = (event) => {
      event.preventDefault();
      if (disposed || !webglActive) return;
      webglActive = false;
      webgl = null;
      if (glCanvas) {
        glCanvas.style.display = 'none';
        glCanvas.dataset.heroSphereGl = 'lost';
      }
      canvas.dataset.heroSphereRenderer = 'canvas2d';
      render(still ? 5 : elapsed);
    };
    if (glCanvas && webglActive) {
      glCanvas.addEventListener('webglcontextlost', handleContextLost);
    }

    let resizeObserver = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(handleLayoutChange);
      resizeObserver.observe(root);
    }
    window.addEventListener('resize', handleLayoutChange);
    if (!still) {
      window.addEventListener('pointermove', handlePointerMove, {
        passive: true,
      });
    }

    updateLayout();
    controllerRef.current = { setPaused };

    if (still) {
      renderStill();
    } else {
      render(0);
      if (!pausedInternal) start();
    }

    if (document.fonts?.ready) {
      document.fonts.ready.then(handleFontsReady).catch(() => {});
    }

    return () => {
      disposed = true;
      stop();
      resizeObserver?.disconnect();
      window.removeEventListener('resize', handleLayoutChange);
      window.removeEventListener('pointermove', handlePointerMove);
      controllerRef.current = null;
      if (glCanvas) {
        glCanvas.removeEventListener('webglcontextlost', handleContextLost);
      }
      if (webgl) webgl.dispose();
      if (glCanvas) {
        glCanvas.style.display = 'none';
        glCanvas.width = 0;
        glCanvas.height = 0;
      }
      canvas.width = 0;
      canvas.height = 0;
    };
  }, [ready, prefersReducedMotion, headingRef, paragraphRef, photoRef]);

  return (
    <>
      <canvas
        ref={glCanvasRef}
        data-hero-effects-gl=""
        aria-hidden="true"
        className="hero-effects pointer-events-none absolute inset-0 z-10 h-full w-full"
        style={{ display: 'none', mixBlendMode: 'plus-lighter' }}
      />
      <canvas
        ref={canvasRef}
        data-hero-effects=""
        aria-hidden="true"
        className="hero-effects pointer-events-none absolute inset-0 z-10 h-full w-full"
      />
    </>
  );
};

export default HeroEffects;
