/* NOIR Café · HoloMosaic background
 * Visual shader adapted from the React Bits HoloMosaic prompt supplied for this project.
 * Vanilla JavaScript/WebGL2 adapter: no React runtime, no build step, no image background.
 * Performance guardrails: adaptive DPR/FPS, 6 FPS staff profile, time-based scheduling, hidden-tab pause and reduced-motion support.
 */
(() => {
  'use strict';
  const MAX_WAVES = 6;
  const MAX_RENDER_DIM = 1100;
  const TILE_PX = 52;
  const EYE = 1.15;
  const INTRO_SECONDS = 2.4;
  const WAVE_SECONDS = 4;
  const SPECTRUMS = {
    full: [400, 700, 0],
    warm: [565, 700, 0],
    cool: [405, 565, 0],
    pearl: [420, 690, 0.55]
  };
  const FILTERS = { none: 0, dither: 1, ascii: 2 };
  const VERTEX = `#version 300 es
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;
  const FRAGMENT = `#version 300 es
precision highp float;
uniform vec2 uRes;
uniform float uPixel;
uniform float uTime;
uniform float uClock;
uniform float uTile;
uniform vec2 uRot;
uniform float uGap;
uniform float uRound;
uniform float uBevel;
uniform float uScatter;
uniform float uTilt;
uniform float uSwirl;
uniform float uRipple;
uniform float uBands;
uniform float uSoft;
uniform float uIntensity;
uniform float uSaturation;
uniform vec3 uSpectrum;
uniform float uGlitter;
uniform float uSheen;
uniform float uGrain;
uniform vec3 uColor;
uniform vec3 uMetal;
uniform vec2 uLight;
uniform vec4 uHover;
uniform vec4 uWaves[${MAX_WAVES}];
uniform vec4 uIntro;
uniform float uFade;
uniform float uOpacity;
uniform float uLightMode;
uniform float uSeed;
uniform float uFrame;
uniform float uFilter;
uniform float uFilterSize;
out vec4 outColor;

float h21(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}

float h31(vec3 p) {
  p = fract(p * vec3(0.1031, 0.1030, 0.0973));
  p += dot(p, p.yxz + 33.33);
  return fract((p.x + p.y) * p.z);
}

float vn3(vec3 p) {
  vec3 i = floor(p);
  vec3 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(mix(h31(i), h31(i + vec3(1, 0, 0)), f.x), mix(h31(i + vec3(0, 1, 0)), h31(i + vec3(1, 1, 0)), f.x), f.y),
    mix(mix(h31(i + vec3(0, 0, 1)), h31(i + vec3(1, 0, 1)), f.x), mix(h31(i + vec3(0, 1, 1)), h31(i + vec3(1, 1, 1)), f.x), f.y),
    f.z
  );
}

vec3 bump3y(vec3 x, vec3 yo) {
  return clamp(1.0 - x * x - yo, 0.0, 1.0);
}

vec3 spectral(float w) {
  float x = clamp((w - 400.0) / 300.0, 0.0, 1.0);
  vec3 c1 = vec3(3.54585104, 2.93225262, 2.41593945);
  vec3 x1 = vec3(0.69549072, 0.49228336, 0.27699880);
  vec3 y1 = vec3(0.02312639, 0.15225084, 0.52607955);
  vec3 c2 = vec3(3.90307140, 3.21182957, 3.96587128);
  vec3 x2 = vec3(0.11748627, 0.86755042, 0.66077860);
  vec3 y2 = vec3(0.84897130, 0.88445281, 0.73949448);
  return bump3y(c1 * (x - x1), y1) + bump3y(c2 * (x - x2), y2);
}

vec3 band(float lam) {
  float window = smoothstep(380.0, 425.0, lam) * (1.0 - smoothstep(680.0, 780.0, lam));
  if (window <= 0.0) return vec3(0.0);
  return spectral(mix(uSpectrum.x, uSpectrum.y, clamp((lam - 380.0) / 400.0, 0.0, 1.0))) * window;
}

float boxDist(vec2 p, float b, float r, out vec2 grad) {
  vec2 q = abs(p) - b + r;
  vec2 m = max(q, 0.0);
  float outside = length(m);
  vec2 sg = vec2(p.x < 0.0 ? -1.0 : 1.0, p.y < 0.0 ? -1.0 : 1.0);
  grad = outside > 0.0 ? sg * m / outside : sg * (q.x > q.y ? vec2(1.0, 0.0) : vec2(0.0, 1.0));
  return outside + min(max(q.x, q.y), 0.0) - r;
}

vec4 shade(vec2 frag, float solid) {
  vec2 c = frag - 0.5 * uRes;
  vec2 s = c / uRes.y;
  vec2 g = vec2(uRot.x * c.x + uRot.y * c.y, uRot.x * c.y - uRot.y * c.x) / uTile;
  vec2 id = floor(g);
  vec2 f = g - id - 0.5;
  vec2 gc = (id + 0.5) * uTile;
  vec2 cell = vec2(uRot.x * gc.x - uRot.y * gc.y, uRot.y * gc.x + uRot.x * gc.y) / uRes.y;
  vec2 seed = vec2(uSeed * 17.13, uSeed * 31.71);
  float h1 = h21(id + seed);
  float h2 = h21(id + seed + 19.7);
  float h3 = h21(id + seed + 41.3);

  float flip = 0.0;
  float presence = 1.0;
  if (uIntro.w > 0.0) {
    float k = clamp((uIntro.z - length(cell - uIntro.xy) * 0.85 - h1 * 0.22) / 0.75, 0.0, 1.0);
    float e = k * k * k * (k * (k * 6.0 - 15.0) + 10.0);
    flip = (1.0 - e) * 1.5707963;
    presence = e;
  }
  for (int i = 0; i < ${MAX_WAVES}; i++) {
    vec4 w = uWaves[i];
    if (w.w <= 0.0) continue;
    float k = clamp(((uClock - w.z) * 0.95 - length(cell - w.xy)) / 0.2, 0.0, 1.0);
    flip += k * k * (3.0 - 2.0 * k) * 3.1415927;
  }

  float ca = cos(flip);
  float sa = sin(flip);
  float squash = max(abs(ca), 0.02);
  float half_ = 0.5 - 0.5 * uGap;
  vec2 grad;
  float d = boxDist(vec2(f.x / squash, f.y), half_, uRound * half_, grad);
  float aa = 1.2 / uTile;
  float aaD = mix(aa, aa / squash, abs(grad.x));
  float cover = mix((1.0 - smoothstep(-aaD, aaD, d)) * smoothstep(0.02, 0.08, abs(ca)), 1.0, solid);
  float alpha = cover * uOpacity;
  if (uFade > 0.0) {
    vec2 uv = frag / uRes;
    vec2 m = clamp(min(uv, 1.0 - uv) / max(uFade * 0.5, 1e-4), 0.0, 1.0);
    m = m * m * m * (m * (m * 6.0 - 15.0) + 10.0);
    alpha *= m.x * m.y;
  }
  if (alpha <= 0.002) return vec4(0.0);

  float edge = smoothstep(-0.02 - 0.07 * uBevel, 0.0, d) * uBevel;
  float inner = smoothstep(0.0, -0.09, d);
  vec3 n = normalize(vec3((vec2(h2, h3) - 0.5) * (0.5 * uTilt) + grad * edge * 0.55, 1.0));
  n = vec3(n.x * ca + n.z * sa, n.y, abs(n.z * ca - n.x * sa));
  vec3 N = vec3(uRot.x * n.x - uRot.y * n.y, uRot.y * n.x + uRot.x * n.y, n.z);
  vec2 hv = cell - uHover.xy;
  float hw = exp(-dot(hv, hv) / (uHover.z * uHover.z)) * uHover.w;
  N = normalize(N + vec3(-hv / uHover.z * hw * 1.3, 0.0));
  float turn = abs(sin(flip));

  float t = uTime;
  float flow = vn3(vec3(s * (1.4 * uSwirl) + seed * 0.013, t * 0.05));
  vec2 rc = vec2(0.15 + 0.22 * sin(t * 0.07), -0.05 + 0.16 * cos(t * 0.053));
  float rip = sin(length(s - rc) * 26.0 - t * 1.2) * 0.5 + 0.5;
  float phi = 6.2831853 * mix(flow, h1, uScatter) + uRipple * 0.9 * rip;
  vec3 T = vec3(cos(phi), sin(phi), 0.0);
  T = normalize(T - dot(T, N) * N);
  vec3 V = normalize(vec3(-s, ${EYE.toFixed(1)}));
  vec3 L = normalize(vec3(uLight, 1.0));
  float D = 1450.0 * uBands;
  vec3 sh = vec3(0.0);
  for (int k = 0; k < 3; k++) {
    float a = float(k) * 2.39996 + 0.7;
    vec3 Lk = normalize(vec3(uLight + vec2(cos(a), sin(a)) * sqrt((float(k) + 0.5) / 3.0) * uSoft, 1.0));
    float x = abs(dot(Lk + V, T)) * D;
    sh += band(x) + 0.6 * band(x * 0.5);
  }
  sh *= presence * (0.62 + 0.38 * inner) / 3.0;
  float lum = dot(sh, vec3(0.2126, 0.7152, 0.0722));
  sh = mix(vec3(lum), sh, uSaturation);
  sh = mix(sh, vec3(lum * 1.15 + 0.08 * presence), uSpectrum.z * 0.6);

  vec3 H = normalize(L + V);
  float ndh = max(dot(N, H), 0.0);
  float wide = pow(ndh, 34.0);
  float tight = pow(ndh, 700.0);
  vec2 spot = uLight * ${EYE.toFixed(1)};
  float pool = pow(max(1.0 - length(s - spot) * 2.1, 0.0), 2.5) * uSheen;

  float spark = 0.0;
  vec3 sparkColor = vec3(1.0);
  if (uGlitter > 0.0) {
    vec2 gq = frag / (uPixel * 6.0);
    vec2 gid = floor(gq) + seed;
    float gh = h21(gid + 3.7);
    if (gh < 0.05 + 0.25 * uGlitter) {
      vec2 off = vec2(h21(gid + 1.3), h21(gid + 5.9)) - 0.5;
      float r = length(fract(gq) - 0.5 - off * 0.45);
      vec3 gn = normalize(vec3((vec2(h21(gid + 9.1), h21(gid + 2.2)) - 0.5) * 0.7 + N.xy, 1.0));
      float twinkle = 0.55 + 0.45 * sin(t * (2.0 + 5.0 * gh) + gh * 70.0);
      spark = smoothstep(0.991, 0.9995, dot(gn, H)) * (1.0 - smoothstep(0.07, 0.24, r)) * twinkle * presence * uGlitter;
      sparkColor = spectral(420.0 + 260.0 * h21(gid + 7.7));
    }
  }

  float grainNoise = h31(vec3(floor(frag / uPixel), uFrame)) - 0.5;
  vec3 col;
  if (uLightMode > 0.5) {
    float ink = max(max(sh.r, sh.g), sh.b) * uIntensity;
    float top = max(max(sh.r, sh.g), sh.b);
    vec3 hue = sh / max(top, 1e-3);
    float chroma = (top - min(min(sh.r, sh.g), sh.b)) / max(top, 1e-3);
    hue = clamp(mix(vec3(dot(hue, vec3(0.2126, 0.7152, 0.0722))), hue, 1.35) * 0.92, 0.0, 1.0);
    hue = mix(uMetal * 0.85, hue, smoothstep(0.08, 0.45, chroma));
    float density = 0.86 * smoothstep(0.0, 0.85, ink);
    vec3 paper = uColor * (1.0 - 0.035 * (1.0 - wide) - 0.05 * edge) + uMetal * (0.08 * tight);
    col = mix(paper, hue * mix(vec3(1.0), uColor, 0.15), density);
    col = mix(col, sparkColor * 0.9, min(spark * 1.4, 0.9));
    col -= abs(grainNoise) * uGrain * 0.35 * clamp(density * 1.6 + spark, 0.0, 1.0);
    col = mix(col, uColor, 0.12 * (1.0 - wide) * (1.0 - density) * pool);
  } else {
    vec3 base = uColor + vec3(0.018, 0.018, 0.024);
    col = base + uMetal * (0.025 + 0.07 * wide + 1.1 * tight + 0.2 * pool + 0.55 * turn * turn) * (0.75 + 0.25 * inner);
    col += sh * (1.65 * uIntensity);
    col += mix(sparkColor, vec3(1.0), 0.45) * spark * 2.4;
    col = col * (1.0 + col / 5.0) / (1.0 + col * 0.55);
    col += grainNoise * uGrain * 0.24;
  }
  col = clamp(col, 0.0, 1.0);
  return vec4(col * alpha, alpha);
}

float bayer(vec2 p) {
  int i = int(mod(p.x, 4.0)) + int(mod(p.y, 4.0)) * 4;
  int m[16] = int[16](0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5);
  return (float(m[i]) + 0.5) / 16.0;
}

float glyph(float level, vec2 uv) {
  int codes[8] = int[8](0, 4194304, 131200, 14336, 459200, 145536, 703136, 11512810);
  vec2 g = floor(uv * 7.0) - 1.0;
  if (g.x < 0.0 || g.y < 0.0 || g.x > 4.0 || g.y > 4.0) return 0.0;
  int code = codes[int(clamp(level * 8.0, 0.0, 7.0))];
  return float((code >> (int(g.x) + 5 * int(4.0 - g.y))) & 1);
}

void main() {
  vec2 frag = gl_FragCoord.xy;
  if (uFilter > 1.5) {
    float size = max(4.0, floor(uPixel * 10.0 * uFilterSize + 0.5));
    vec2 cellId = floor(frag / size);
    vec4 sampled = shade((cellId + 0.5) * size, 1.0);
    if (sampled.a <= 0.002) {
      outColor = vec4(0.0);
      return;
    }
    vec3 col = sampled.rgb / sampled.a;
    float ink = pow(clamp(length(col - uColor) * 1.25, 0.0, 1.0), 0.85);
    float on = glyph(ink, (frag - cellId * size) / size);
    float top = max(max(col.r, col.g), col.b);
    vec3 tone = uLightMode > 0.5 ? col * 0.82 : mix(col, col / max(top, 0.25), 0.4);
    float alpha = on * sampled.a;
    outColor = vec4(clamp(tone, 0.0, 1.0) * alpha, alpha);
  } else if (uFilter > 0.5) {
    float size = max(1.0, floor(uPixel * 2.0 * uFilterSize + 0.5));
    vec2 cellId = floor(frag / size);
    vec4 sampled = shade((cellId + 0.5) * size, 0.0);
    float threshold = bayer(cellId);
    float alpha = sampled.a >= 0.999 ? 1.0 : step(threshold, sampled.a);
    if (alpha <= 0.0) {
      outColor = vec4(0.0);
      return;
    }
    vec3 col = sampled.rgb / max(sampled.a, 1e-3);
    vec3 levels = clamp(uColor + floor((col - uColor) * 4.0 + threshold) / 4.0, 0.0, 1.0);
    outColor = vec4(levels * alpha, alpha);
  } else {
    outColor = shade(frag, 0.0);
  }
}`;
  const UNIFORMS = [
    'uRes','uPixel','uTime','uClock','uTile','uRot','uGap','uRound','uBevel',
    'uScatter','uTilt','uSwirl','uRipple','uBands','uSoft','uIntensity',
    'uSaturation','uSpectrum','uGlitter','uSheen','uGrain','uColor','uMetal',
    'uLight','uHover','uWaves','uIntro','uFade','uOpacity','uLightMode','uSeed',
    'uFrame','uFilter','uFilterSize'
  ];
  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
  const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  const isCoarsePointer = window.matchMedia?.('(pointer: coarse)').matches ?? false;

  function compile(gl, type, source) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      console.warn('NOIR HoloMosaic shader compilation failed:', gl.getShaderInfoLog(shader));
      gl.deleteShader(shader);
      return null;
    }
    return shader;
  }

  function hexToRgb(gl, value, fallback) {
    const probe = document.createElement('canvas');
    probe.width = probe.height = 1;
    const ctx = probe.getContext('2d', { willReadFrequently: true });
    if (!ctx) return fallback;
    ctx.fillStyle = '#000';
    ctx.fillStyle = value;
    ctx.fillRect(0, 0, 1, 1);
    const data = ctx.getImageData(0, 0, 1, 1).data;
    return [data[0] / 255, data[1] / 255, data[2] / 255];
  }

  function mount() {
    const page = document.body;
    const isStaffPage = Boolean(page?.classList.contains('workspace-page'));
    const isCustomerPage = Boolean(page?.classList.contains('public-page'));
    if (!isStaffPage && !isCustomerPage) return;
    if (document.getElementById('noir-holo-mosaic')) return;

    const canvas = document.createElement('canvas');
    canvas.id = 'noir-holo-mosaic';
    canvas.className = 'holo-mosaic-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    page.prepend(canvas);

    const gl = canvas.getContext('webgl2', {
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'low-power'
    });
    if (!gl) {
      page.classList.add('holo-mosaic-fallback');
      canvas.remove();
      return;
    }

    const vertexShader = compile(gl, gl.VERTEX_SHADER, VERTEX);
    const fragmentShader = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT);
    if (!vertexShader || !fragmentShader) {
      page.classList.add('holo-mosaic-fallback');
      canvas.remove();
      return;
    }
    const program = gl.createProgram();
    gl.attachShader(program, vertexShader);
    gl.attachShader(program, fragmentShader);
    gl.linkProgram(program);
    gl.deleteShader(vertexShader);
    gl.deleteShader(fragmentShader);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.warn('NOIR HoloMosaic program link failed:', gl.getProgramInfoLog(program));
      gl.deleteProgram(program);
      page.classList.add('holo-mosaic-fallback');
      canvas.remove();
      return;
    }

    const uniforms = Object.fromEntries(UNIFORMS.map(name => [name, gl.getUniformLocation(program, name)]));
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    gl.useProgram(program);

    // Match the supplied HoloMosaic usage values, with a conservative DPR cap.
    const settings = {
      color: '#120f17',
      metalColor: '#c8cdd8',
      spectrum: SPECTRUMS.full,
      tileSize: 1,
      gap: 0.08,
      roundness: 0.15,
      bevel: 0.35,
      rotation: 0,
      scatter: 0.12,
      tilt: 0.12,
      swirl: 1,
      ripple: 0.6,
      bands: 1,
      softness: 0.5,
      intensity: 1,
      saturation: 1,
      glitter: 0.4,
      sheen: 0.5,
      grain: 0.08,
      speed: prefersReducedMotion ? 0 : (isStaffPage ? 0.14 : (isCoarsePointer ? 0.28 : 0.5)),
      variation: 0,
      filter: FILTERS.none,
      filterSize: 1,
      fade: 0,
      opacity: 0.98,
      intro: !isStaffPage && !prefersReducedMotion,
      mouseInteraction: !isStaffPage && !isCoarsePointer && !prefersReducedMotion,
      mouseStrength: 0.7,
      mouseRadius: 0.25,
      flipOnClick: !isStaffPage && !isCoarsePointer && !prefersReducedMotion,
      lightMode: false,
      paused: prefersReducedMotion
    };

    const color = hexToRgb(gl, settings.color, [0.07, 0.06, 0.09]);
    const metal = hexToRgb(gl, settings.metalColor, [0.78, 0.8, 0.85]);
    const waves = new Float32Array(MAX_WAVES * 4);
    const state = {
      width: 1,
      height: 1,
      ratio: 1,
      time: 17,
      clock: 0,
      frame: 0,
      intro: settings.intro ? 0 : INTRO_SECONDS,
      pointer: { x: 0, y: 0, inside: false },
      light: { x: 0, y: 0, vx: 0, vy: 0 },
      hover: { x: 0, y: 0, vx: 0, vy: 0, presence: 0 },
      follow: 0,
      activeWaves: []
    };

    let alive = true;
    let visible = true;
    let raf = 0;
    let frameTimer = 0;
    let lastFrameAt = 0;
    let lastTickAt = 0;
    const targetFps = isStaffPage ? 6 : (isCoarsePointer ? 10 : 16);
    const minFrameGap = 1000 / targetFps;

    function aspect() { return state.width / Math.max(state.height, 1); }
    function homeLight() {
      return {
        x: 0.46 * aspect() * Math.cos(state.time * 0.29 + 0.4),
        y: 0.36 * Math.sin(state.time * 0.41 + 1.1)
      };
    }
    function toSurface(x, y) {
      return { x: (x - state.width / 2) / state.height, y: (state.height / 2 - y) / state.height };
    }
    function spring(body, target, stiffness, damping, dt) {
      body.vx += (stiffness * (target.x - body.x) - damping * body.vx) * dt;
      body.vy += (stiffness * (target.y - body.y) - damping * body.vy) * dt;
      body.x += body.vx * dt;
      body.y += body.vy * dt;
    }

    function resize() {
      const width = Math.max(1, window.innerWidth);
      const height = Math.max(1, window.innerHeight);
      const baseDpr = isStaffPage ? (isCoarsePointer ? 0.20 : 0.26) : (isCoarsePointer ? 0.36 : 0.54);
      const longest = Math.max(width, height) * baseDpr;
      const ratio = longest > MAX_RENDER_DIM ? baseDpr * MAX_RENDER_DIM / longest : baseDpr;
      const w = Math.max(1, Math.round(width * ratio));
      const h = Math.max(1, Math.round(height * ratio));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      state.width = width;
      state.height = height;
      state.ratio = h / height;
      if (!state.light.x && !state.light.y) Object.assign(state.light, homeLight());
      draw();
    }

    function draw() {
      if (!alive || gl.isContextLost()) return;
      const u = uniforms;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.disable(gl.BLEND);
      gl.useProgram(program);
      gl.bindVertexArray(vao);

      waves.fill(0);
      state.activeWaves.forEach((wave, index) => {
        waves[index * 4] = wave.x;
        waves[index * 4 + 1] = wave.y;
        waves[index * 4 + 2] = wave.start;
        waves[index * 4 + 3] = 1;
      });
      const introLive = state.intro < INTRO_SECONDS && !prefersReducedMotion;
      gl.uniform2f(u.uRes, canvas.width, canvas.height);
      gl.uniform1f(u.uPixel, state.ratio);
      gl.uniform1f(u.uTime, state.time);
      gl.uniform1f(u.uClock, state.clock);
      gl.uniform1f(u.uTile, TILE_PX * settings.tileSize * state.ratio);
      gl.uniform2f(u.uRot, Math.cos(settings.rotation), Math.sin(settings.rotation));
      gl.uniform1f(u.uGap, settings.gap);
      gl.uniform1f(u.uRound, settings.roundness);
      gl.uniform1f(u.uBevel, settings.bevel);
      gl.uniform1f(u.uScatter, settings.scatter);
      gl.uniform1f(u.uTilt, settings.tilt);
      gl.uniform1f(u.uSwirl, settings.swirl);
      gl.uniform1f(u.uRipple, settings.ripple);
      gl.uniform1f(u.uBands, settings.bands);
      gl.uniform1f(u.uSoft, 0.02 + 0.2 * settings.softness);
      gl.uniform1f(u.uIntensity, settings.intensity);
      gl.uniform1f(u.uSaturation, settings.saturation);
      gl.uniform3f(u.uSpectrum, ...settings.spectrum);
      gl.uniform1f(u.uGlitter, settings.glitter);
      gl.uniform1f(u.uSheen, settings.sheen);
      gl.uniform1f(u.uGrain, settings.grain);
      gl.uniform3f(u.uColor, ...color);
      gl.uniform3f(u.uMetal, ...metal);
      gl.uniform2f(u.uLight, state.light.x / EYE, state.light.y / EYE);
      gl.uniform4f(u.uHover, state.hover.x, state.hover.y, settings.mouseRadius, 0.8 * state.hover.presence * settings.mouseStrength);
      gl.uniform4fv(u.uWaves, waves);
      gl.uniform4f(u.uIntro, 0, 0, state.intro, introLive ? 1 : 0);
      gl.uniform1f(u.uFade, settings.fade);
      gl.uniform1f(u.uOpacity, settings.opacity);
      gl.uniform1f(u.uLightMode, settings.lightMode ? 1 : 0);
      gl.uniform1f(u.uSeed, settings.variation * 0.618);
      gl.uniform1f(u.uFrame, state.frame % 613);
      gl.uniform1f(u.uFilter, settings.filter);
      gl.uniform1f(u.uFilterSize, settings.filterSize);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.bindVertexArray(null);
    }

    function schedule() {
      if (raf || frameTimer || !alive || !visible || document.hidden || prefersReducedMotion) return;
      const elapsed = lastFrameAt ? performance.now() - lastFrameAt : minFrameGap;
      const wait = Math.max(0, minFrameGap - elapsed);
      frameTimer = window.setTimeout(() => {
        frameTimer = 0;
        if (alive && visible && !document.hidden) raf = requestAnimationFrame(frame);
      }, wait);
    }
    function frame(nowMs) {
      raf = 0;
      if (!alive || !visible || document.hidden || gl.isContextLost()) return;
      if (lastFrameAt && nowMs - lastFrameAt < minFrameGap) {
        raf = requestAnimationFrame(frame);
        return;
      }
      const dt = lastTickAt ? Math.min(0.05, (nowMs - lastTickAt) / 1000) : 0;
      lastFrameAt = nowMs;
      lastTickAt = nowMs;
      state.frame += 1;
      state.clock += dt;
      state.intro = Math.min(INTRO_SECONDS, state.intro + dt);
      state.time += dt * settings.speed;
      state.activeWaves = state.activeWaves.filter(wave => state.clock - wave.start < WAVE_SECONDS);

      const pointerActive = settings.mouseInteraction && state.pointer.inside;
      const pointerTarget = pointerActive ? toSurface(state.pointer.x, state.pointer.y) : null;
      state.follow += ((pointerActive ? 1 : 0) - state.follow) * (1 - Math.exp(-dt / (pointerActive ? 0.45 : 1.2)));
      const home = homeLight();
      const goal = pointerTarget
        ? { x: home.x + (pointerTarget.x - home.x) * state.follow, y: home.y + (pointerTarget.y - home.y) * state.follow }
        : home;
      if (dt > 0) spring(state.light, goal, 38, 11, dt);
      if (pointerTarget) {
        if (!state.hover.placed) {
          state.hover.x = pointerTarget.x; state.hover.y = pointerTarget.y;
          state.hover.vx = 0; state.hover.vy = 0; state.hover.placed = true;
        }
        if (dt > 0) spring(state.hover, pointerTarget, 90, 18, dt);
      }
      const hoverGoal = pointerTarget ? 1 : 0;
      state.hover.presence += (hoverGoal - state.hover.presence) * (1 - Math.exp(-dt / (hoverGoal > state.hover.presence ? 0.3 : 0.6)));
      if (!pointerTarget && state.hover.presence < 0.001) state.hover.placed = false;
      draw();
      schedule();
    }

    const onPointerMove = event => {
      state.pointer.x = event.clientX;
      state.pointer.y = event.clientY;
      state.pointer.inside = true;
    };
    const onPointerLeave = () => { state.pointer.inside = false; };
    const onPointerDown = event => {
      if (!settings.flipOnClick || event.button !== 0 || prefersReducedMotion) return;
      if (event.target instanceof Element && event.target.closest('a,button,input,textarea,select,label,[role="button"]')) return;
      const bounds = canvas.getBoundingClientRect();
      const x = event.clientX - bounds.left;
      const y = event.clientY - bounds.top;
      if (x < 0 || y < 0 || x > bounds.width || y > bounds.height) return;
      const point = toSurface(x, y);
      state.activeWaves.push({ x: point.x, y: point.y, start: state.clock });
      while (state.activeWaves.length > MAX_WAVES) state.activeWaves.shift();
      schedule();
    };
    const onVisibility = () => {
      if (document.hidden) {
        if (raf) cancelAnimationFrame(raf);
        if (frameTimer) clearTimeout(frameTimer);
        raf = 0;
        frameTimer = 0;
        lastTickAt = 0;
      } else {
        lastFrameAt = 0;
        schedule();
      }
    };
    const onContextLost = event => {
      event.preventDefault();
      alive = false;
      page.classList.add('holo-mosaic-fallback');
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    };

    const observer = new ResizeObserver(resize);
    observer.observe(document.documentElement);
    window.addEventListener('resize', resize, { passive: true });
    if (settings.mouseInteraction) {
      window.addEventListener('pointermove', onPointerMove, { passive: true });
      document.documentElement.addEventListener('pointerleave', onPointerLeave, { passive: true });
    }
    if (settings.flipOnClick) window.addEventListener('pointerdown', onPointerDown, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);
    canvas.addEventListener('webglcontextlost', onContextLost);
    resize();
    if (prefersReducedMotion) draw();
    else schedule();

    window.addEventListener('pagehide', () => {
      alive = false;
      if (raf) cancelAnimationFrame(raf);
      if (frameTimer) clearTimeout(frameTimer);
      observer.disconnect();
      window.removeEventListener('resize', resize);
      if (settings.mouseInteraction) {
        window.removeEventListener('pointermove', onPointerMove);
        document.documentElement.removeEventListener('pointerleave', onPointerLeave);
      }
      if (settings.flipOnClick) window.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('visibilitychange', onVisibility);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      if (!gl.isContextLost()) {
        gl.deleteVertexArray(vao);
        gl.deleteProgram(program);
      }
    }, { once: true });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount, { once: true });
  else mount();
})();
