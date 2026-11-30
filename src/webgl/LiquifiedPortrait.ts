/**
 * Raw WebGL2 Natural Liquid Color Portrait Engine.
 * - Isolates the subject cleanly from the dark studio backdrop with a corner-seeded BFS + smoothed torso mask.
 * - Runs a real 2D Eulerian ping-pong fluid simulation (advection + curl vorticity + Laplacian diffusion)
 *   in an offscreen framebuffer (RGBA16F when supported, RGBA8 fallback).
 * - Composites the fluid dye directly over the 100% sharp, undistorted portrait:
 *   crisp editorial black & white at rest, natural liquid-diffusing color wherever the cursor flows.
 */

const SIM_WIDTH = 240;
const SIM_HEIGHT = 300;

const QUAD_VERTEX_SHADER = /* glsl */ `#version 300 es
precision highp float;

const vec2 QUAD[4] = vec2[4](
  vec2(-1.0, -1.0),
  vec2( 1.0, -1.0),
  vec2(-1.0,  1.0),
  vec2( 1.0,  1.0)
);

out vec2 vUv;
out vec2 vNdc;

void main() {
  vec2 pos = QUAD[gl_VertexID];
  vNdc = pos;
  vUv = pos * 0.5 + 0.5;
  gl_Position = vec4(pos, 0.0, 1.0);
}
`;

/**
 * Pass 1: Ping-pong fluid simulation shader.
 * Stores (velX, velY, dye, 1.0) in RGBA (centered at 0.5 for velocity when using RGBA8).
 */
const SIM_FRAGMENT_SHADER = /* glsl */ `#version 300 es
precision highp float;

in vec2 vUv;

uniform sampler2D uPrevSim;
uniform vec2 uTexelSize;
uniform float uTexAspect;
uniform float uTime;
uniform float uDt;
uniform float uIsFloat;
uniform float uHover;
uniform vec2 uCursorUv;
uniform vec2 uPrevCursorUv;
uniform vec2 uCursorVel;
uniform float uClickSplash;
uniform vec2 uClickUv;

out vec4 fragColor;

float hash21(vec2 p) {
  p = fract(p * vec2(127.1, 311.7));
  p += dot(p, p + 34.5);
  return fract(p.x * p.y);
}

float noise2D(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
    mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

// Divergence-free curl noise for gentle organic fluid eddies
vec2 curlForce(vec2 p) {
  float eps = 0.02;
  float n1 = noise2D(p + vec2(0.0, eps));
  float n2 = noise2D(p - vec2(0.0, eps));
  float n3 = noise2D(p + vec2(eps, 0.0));
  float n4 = noise2D(p - vec2(eps, 0.0));
  float dndy = (n1 - n2) / (2.0 * eps);
  float dndx = (n3 - n4) / (2.0 * eps);
  return vec2(dndy, -dndx);
}

vec3 decodeState(vec4 raw) {
  if (uIsFloat > 0.5) {
    return raw.rgb;
  }
  return vec3((raw.r - 0.5) * 2.0, (raw.g - 0.5) * 2.0, raw.b);
}

vec4 encodeState(vec2 vel, float dye) {
  if (uIsFloat > 0.5) {
    return vec4(vel, dye, 1.0);
  }
  return vec4(
    clamp(vel.x * 0.5 + 0.5, 0.0, 1.0),
    clamp(vel.y * 0.5 + 0.5, 0.0, 1.0),
    clamp(dye, 0.0, 1.0),
    1.0
  );
}

float distToSegment(vec2 p, vec2 a, vec2 b) {
  vec2 pa = p - a;
  vec2 ba = b - a;
  float h = clamp(dot(pa, ba) / max(dot(ba, ba), 0.000001), 0.0, 1.0);
  return length(pa - ba * h);
}

void main() {
  vec3 center = decodeState(texture(uPrevSim, vUv));
  vec2 vel = center.xy;

  // 1. Semi-Lagrangian advection along current velocity (carries the liquid ribbon forward)
  vec2 backUv = clamp(vUv - vel * uDt * 0.15, vec2(0.002), vec2(0.998));
  vec3 advected = decodeState(texture(uPrevSim, backUv));

  // 2. Controlled Laplacian diffusion so the trail keeps a sleek liquid ribbon shape
  vec2 stepUv = uTexelSize * 1.15;
  vec3 nL = decodeState(texture(uPrevSim, clamp(backUv - vec2(stepUv.x, 0.0), 0.0, 1.0)));
  vec3 nR = decodeState(texture(uPrevSim, clamp(backUv + vec2(stepUv.x, 0.0), 0.0, 1.0)));
  vec3 nD = decodeState(texture(uPrevSim, clamp(backUv - vec2(0.0, stepUv.y), 0.0, 1.0)));
  vec3 nU = decodeState(texture(uPrevSim, clamp(backUv + vec2(0.0, stepUv.y), 0.0, 1.0)));
  vec3 blurred = (nL + nR + nD + nU) * 0.25;

  vec2 nextVel = mix(advected.xy, blurred.xy, 0.14);
  float nextDye = mix(advected.z, blurred.z, 0.09);

  // 3. Organic curl eddy drift so the trailing ribbon swirls into wisps as it fades
  vec2 aspectVec = vec2(uTexAspect, 1.0);
  vec2 pUv = vUv * aspectVec;
  vec2 eddy = curlForce(pUv * 5.2 + vec2(uTime * 0.22, -uTime * 0.18));
  nextVel += eddy * (0.042 * nextDye) * uDt * 60.0;

  // Fluid momentum & ~2.5s graceful trail evaporation back into B&W
  float speedFactor = clamp(uDt * 60.0, 0.25, 2.5);
  nextVel *= pow(0.955, speedFactor);
  nextDye = max(0.0, nextDye * pow(0.989, speedFactor) - 0.0007 * speedFactor);

  // 4. Continuous capsule splat along cursor movement -> sleek liquid ribbon trail
  if (uHover > 0.01) {
    vec2 a = uPrevCursorUv * aspectVec;
    vec2 b = uCursorUv * aspectVec;
    float dSeg = distToSegment(pUv, a, b);

    // Subtle organic wave along the ribbon edge
    float nEdge = (noise2D(pUv * 15.0 + vec2(uTime * 0.75, -uTime * 0.65)) - 0.5) * 0.016;
    float brushR = 0.068;
    float splat = exp(-pow(max(0.0, dSeg + nEdge) / brushR, 2.0)) * uHover;

    vec2 pushVel = clamp(uCursorVel, vec2(-2.5), vec2(2.5)) * 0.68;
    vec2 dirFromCursor = length(pUv - b) > 0.001 ? normalize(pUv - b) : vec2(0.0);
    nextVel += (pushVel + dirFromCursor * 0.06) * splat * 0.55;
    nextDye = max(nextDye, splat);
  }

  // 5. Click watercolor bloom impulse
  if (uClickSplash > 0.01) {
    vec2 cPos = uClickUv * aspectVec;
    vec2 diff = pUv - cPos;
    float dClick = length(diff);
    float ring = exp(-pow(dClick / 0.14, 2.0));
    vec2 radial = dClick > 0.001 ? diff / dClick : vec2(0.0);
    nextVel += radial * ring * 0.85 * uClickSplash;
    nextDye = max(nextDye, ring * uClickSplash);
  }

  // Clamp velocity to keep simulation 100% stable
  float vLen = length(nextVel);
  if (vLen > 0.98) {
    nextVel = (nextVel / vLen) * 0.98;
  }

  fragColor = encodeState(nextVel, clamp(nextDye, 0.0, 1.0));
}
`;

/**
 * Pass 2: Composite shader.
 * Renders the 100% sharp, undistorted portrait and smoothly reveals natural color
 * wherever the advected fluid dye flows.
 */
const COMPOSITE_FRAGMENT_SHADER = /* glsl */ `#version 300 es
precision highp float;

in vec2 vNdc;

uniform sampler2D uTexture;
uniform sampler2D uFluidTex;
uniform float uAspect;
uniform float uTexAspect;
uniform float uIsFloat;

out vec4 fragColor;

vec2 ndcToPortraitUv(vec2 ndc) {
  float hScale = 1.78;
  float u = (ndc.x * uAspect) / (hScale * uTexAspect) + 0.5;
  float v = (ndc.y + 1.0) / hScale;
  return vec2(u, v);
}

void main() {
  vec2 uv = ndcToPortraitUv(vNdc);
  if (uv.x <= 0.001 || uv.x >= 0.999 || uv.y <= 0.001 || uv.y >= 0.999) {
    discard;
  }

  // Exact, undistorted portrait sampling
  vec4 sampleColor = texture(uTexture, uv);
  if (sampleColor.a < 0.004) {
    discard;
  }

  // Smoothly sample fluid dye density from the ping-pong simulation texture
  vec4 simSample = texture(uFluidTex, uv);
  float dye = simSample.b;

  // Crisp yet supple liquid trail silhouette with subtle glossy edge rim
  float colorMix = smoothstep(0.08, 0.54, dye);
  float edgeSheen = smoothstep(0.06, 0.24, dye) * (1.0 - smoothstep(0.28, 0.62, dye)) * 0.065;

  float luma = dot(sampleColor.rgb, vec3(0.299, 0.587, 0.114));
  float bwVal = smoothstep(0.01, 0.96, pow(luma, 0.94));
  vec3 bwRgb = vec3(bwVal);

  // Rich natural portrait color inside the liquid trail + subtle wet edge sheen
  vec3 boostedColor = mix(vec3(luma), sampleColor.rgb, 1.18);
  vec3 finalRgb = mix(bwRgb, boostedColor, colorMix) + vec3(edgeSheen);

  fragColor = vec4(finalRgb, sampleColor.a);
}
`;

/**
 * Converts normalized device coordinates (nx, ny in [-1, 1]) to portrait UV space [0, 1].
 */
export function ndcToPortraitUv(
  ndcX: number,
  ndcY: number,
  aspect: number,
  texAspect = 0.8
): { u: number; v: number } {
  const hScale = 1.78;
  return {
    u: (ndcX * aspect) / (hScale * texAspect) + 0.5,
    v: (ndcY + 1.0) / hScale,
  };
}

function compileShader(
  gl: WebGL2RenderingContext,
  type: number,
  source: string
): WebGLShader {
  const shader = gl.createShader(type);
  if (!shader) throw new Error('Failed to create WebGL shader');
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(shader) || 'Unknown shader compile error';
    gl.deleteShader(shader);
    throw new Error(log);
  }
  return shader;
}

function createProgram(
  gl: WebGL2RenderingContext,
  vsSource: string,
  fsSource: string
): WebGLProgram {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vsSource);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fsSource);
  const program = gl.createProgram();
  if (!program) throw new Error('Failed to create WebGL program');
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const log = gl.getProgramInfoLog(program) || 'Unknown program link error';
    gl.deleteProgram(program);
    throw new Error(log);
  }
  return program;
}

interface SimTarget {
  fbo: WebGLFramebuffer;
  texture: WebGLTexture;
}

function createSimTarget(
  gl: WebGL2RenderingContext,
  width: number,
  height: number,
  useHalfFloat: boolean
): SimTarget | null {
  const texture = gl.createTexture();
  const fbo = gl.createFramebuffer();
  if (!texture || !fbo) return null;

  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

  if (useHalfFloat) {
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA16F,
      width,
      height,
      0,
      gl.RGBA,
      gl.HALF_FLOAT,
      null
    );
  } else {
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA8,
      width,
      height,
      0,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      null
    );
  }

  gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
  gl.framebufferTexture2D(
    gl.FRAMEBUFFER,
    gl.COLOR_ATTACHMENT0,
    gl.TEXTURE_2D,
    texture,
    0
  );

  const status = gl.checkFramebufferStatus(gl.FRAMEBUFFER);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.bindTexture(gl.TEXTURE_2D, null);

  if (status !== gl.FRAMEBUFFER_COMPLETE) {
    gl.deleteFramebuffer(fbo);
    gl.deleteTexture(texture);
    return null;
  }

  return { fbo, texture };
}

/**
 * Isolates the portrait subject from the flat dark studio backdrop using a leak-proof
 * corner-seeded BFS + vertically smoothed torso fill + feathered alpha edge.
 */
function prepareMaskedPortraitCanvas(img: HTMLImageElement): {
  canvas: HTMLCanvasElement;
  alphaMask: Float32Array;
  width: number;
  height: number;
} {
  const w = 640;
  const h = 800;
  const offscreen = document.createElement('canvas');
  offscreen.width = w;
  offscreen.height = h;
  const ctx = offscreen.getContext('2d', { willReadFrequently: true });
  if (!ctx) throw new Error('2D context unavailable');

  const srcW = img.naturalWidth;
  const srcH = img.naturalHeight;
  const cropTop = srcH * 0.08;
  const cropH = srcH * 0.90;
  const srcAspect = srcW / Math.max(1, cropH);
  const targetAspect = w / h;

  let drawW = w;
  let drawH = h;
  let offsetX = 0;
  let offsetY = 0;
  if (srcAspect > targetAspect) {
    drawW = h * srcAspect;
    offsetX = (w - drawW) * 0.5;
  } else {
    drawH = w / srcAspect;
    offsetY = (h - drawH) * 0.5;
  }

  ctx.fillStyle = '#121212';
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(img, 0, cropTop, srcW, cropH, offsetX, offsetY, drawW, drawH);

  const imgData = ctx.getImageData(0, 0, w, h);
  const { data } = imgData;
  const total = w * h;

  let bgR = 0;
  let bgG = 0;
  let bgB = 0;
  let bgSamples = 0;
  for (let py = 2; py < 22; py++) {
    for (let px = 2; px < 22; px++) {
      for (const sx of [px, w - 1 - px]) {
        const p4 = (py * w + sx) * 4;
        bgR += data[p4];
        bgG += data[p4 + 1];
        bgB += data[p4 + 2];
        bgSamples++;
      }
    }
  }
  bgR /= bgSamples;
  bgG /= bgSamples;
  bgB /= bgSamples;

  const rawLum = new Float32Array(total);
  const rawGrad = new Float32Array(total);
  const isBg = new Uint8Array(total);

  for (let i = 0; i < total; i++) {
    const p4 = i * 4;
    rawLum[i] =
      (0.299 * data[p4] + 0.587 * data[p4 + 1] + 0.114 * data[p4 + 2]) / 255;
  }

  for (let py = 1; py < h - 1; py++) {
    for (let px = 1; px < w - 1; px++) {
      const i = py * w + px;
      rawGrad[i] =
        Math.abs(rawLum[i + 1] - rawLum[i - 1]) +
        Math.abs(rawLum[i + w] - rawLum[i - w]);
    }
  }

  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const trySeed = (px: number, py: number) => {
    const i = py * w + px;
    if (isBg[i]) return;
    isBg[i] = 1;
    queue[tail++] = i;
  };

  for (let px = 0; px < w; px += 4) trySeed(px, 0);
  for (let py = 0; py < Math.floor(h * 0.72); py += 4) {
    trySeed(0, py);
    trySeed(w - 1, py);
  }

  while (head < tail) {
    const idx = queue[head++];
    const px = idx % w;
    const py = (idx / w) | 0;

    const neighbors = [
      px > 0 ? idx - 1 : -1,
      px < w - 1 ? idx + 1 : -1,
      py > 0 ? idx - w : -1,
      py < h - 1 ? idx + w : -1,
    ];

    for (let k = 0; k < 4; k++) {
      const nIdx = neighbors[k];
      if (nIdx < 0 || isBg[nIdx]) continue;

      const npx = nIdx % w;
      const npy = (nIdx / w) | 0;
      const nx = (npx / (w - 1)) * 2.0 - 1.0;
      const ny = 1.0 - (npy / (h - 1)) * 2.0;

      const inFaceCore = (nx / 0.26) ** 2 + ((ny - 0.24) / 0.36) ** 2 < 1.0;
      const inNeckCollar = Math.abs(nx) < 0.24 && ny < 0.16;
      const inTorsoCore = (nx / 0.56) ** 2 + ((ny + 0.72) / 0.56) ** 2 < 1.0;
      if (inFaceCore || inNeckCollar || inTorsoCore) continue;

      const p4 = nIdx * 4;
      const r = data[p4];
      const g = data[p4 + 1];
      const b = data[p4 + 2];
      const maxDiff = Math.max(
        Math.abs(r - bgR),
        Math.abs(g - bgG),
        Math.abs(b - bgB)
      );
      const chroma = Math.max(r, g, b) - Math.min(r, g, b);

      if (maxDiff <= 9 && chroma <= 8 && rawGrad[nIdx] < 0.032) {
        isBg[nIdx] = 1;
        queue[tail++] = nIdx;
      }
    }
  }

  const startRow = Math.floor(h * 0.42);
  const leftArr = new Int32Array(h).fill(-1);
  const rightArr = new Int32Array(h).fill(-1);

  for (let py = startRow; py < h; py++) {
    let leftMost = -1;
    let rightMost = -1;
    for (let px = 0; px < w; px++) {
      if (!isBg[py * w + px]) {
        if (leftMost === -1) leftMost = px;
        rightMost = px;
      }
    }
    leftArr[py] = leftMost;
    rightArr[py] = rightMost;
  }

  for (let py = startRow; py < h; py++) {
    if (leftArr[py] === -1) continue;
    let sumL = 0;
    let sumR = 0;
    let cnt = 0;
    for (let k = -6; k <= 6; k++) {
      const r = py + k;
      if (r >= startRow && r < h && leftArr[r] !== -1) {
        sumL += leftArr[r];
        sumR += rightArr[r];
        cnt++;
      }
    }
    const smoothL = Math.round(sumL / cnt);
    const smoothR = Math.round(sumR / cnt);
    for (let px = 0; px < w; px++) {
      isBg[py * w + px] = px >= smoothL && px <= smoothR ? 0 : 1;
    }
  }

  const fgMask = new Float32Array(total);
  for (let i = 0; i < total; i++) fgMask[i] = isBg[i] ? 0.0 : 1.0;

  const tempMask = new Float32Array(total);
  for (let pass = 0; pass < 3; pass++) {
    for (let py = 1; py < h - 1; py++) {
      for (let px = 1; px < w - 1; px++) {
        const i = py * w + px;
        tempMask[i] =
          (fgMask[i] * 2 +
            fgMask[i - 1] +
            fgMask[i + 1] +
            fgMask[i - w] +
            fgMask[i + w]) /
          6.0;
      }
    }
    fgMask.set(tempMask);
  }

  for (let py = 0; py < h; py++) {
    for (let px = 0; px < w; px++) {
      const i = py * w + px;
      const edgeFadeX = Math.min(1.0, px / 18, (w - 1 - px) / 18);
      const a = Math.max(0, Math.min(1, fgMask[i] * edgeFadeX));
      fgMask[i] = a;
      data[i * 4 + 3] = Math.round(a * 255);
    }
  }

  ctx.putImageData(imgData, 0, 0);
  return { canvas: offscreen, alphaMask: fgMask, width: w, height: h };
}

export class LiquifiedPortrait {
  private gl: WebGL2RenderingContext;
  private simProgram: WebGLProgram;
  private compProgram: WebGLProgram;
  private vao: WebGLVertexArrayObject;
  private portraitTex: WebGLTexture;
  private simTargets: [SimTarget, SimTarget];
  private simIndex = 0;
  private isFloatSim: boolean;
  private alphaMask: Float32Array;
  private texW: number;
  private texH: number;
  readonly texAspect: number;

  private simUniforms: {
    uPrevSim: WebGLUniformLocation | null;
    uTexelSize: WebGLUniformLocation | null;
    uTexAspect: WebGLUniformLocation | null;
    uTime: WebGLUniformLocation | null;
    uDt: WebGLUniformLocation | null;
    uIsFloat: WebGLUniformLocation | null;
    uHover: WebGLUniformLocation | null;
    uCursorUv: WebGLUniformLocation | null;
    uPrevCursorUv: WebGLUniformLocation | null;
    uCursorVel: WebGLUniformLocation | null;
    uClickSplash: WebGLUniformLocation | null;
    uClickUv: WebGLUniformLocation | null;
  };

  private compUniforms: {
    uTexture: WebGLUniformLocation | null;
    uFluidTex: WebGLUniformLocation | null;
    uAspect: WebGLUniformLocation | null;
    uTexAspect: WebGLUniformLocation | null;
    uIsFloat: WebGLUniformLocation | null;
  };

  constructor(canvas: HTMLCanvasElement, image: HTMLImageElement) {
    const gl = canvas.getContext('webgl2', {
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
      premultipliedAlpha: false,
    });
    if (!gl) {
      throw new Error('WebGL2 is not supported in this browser.');
    }
    this.gl = gl;

    this.simProgram = createProgram(gl, QUAD_VERTEX_SHADER, SIM_FRAGMENT_SHADER);
    this.compProgram = createProgram(
      gl,
      QUAD_VERTEX_SHADER,
      COMPOSITE_FRAGMENT_SHADER
    );

    const vao = gl.createVertexArray();
    if (!vao) throw new Error('Failed to create VAO');
    this.vao = vao;

    const prepared = prepareMaskedPortraitCanvas(image);
    this.alphaMask = prepared.alphaMask;
    this.texW = prepared.width;
    this.texH = prepared.height;
    this.texAspect = prepared.width / prepared.height;

    const portraitTex = gl.createTexture();
    if (!portraitTex) throw new Error('Failed to create portrait texture');
    this.portraitTex = portraitTex;

    gl.bindTexture(gl.TEXTURE_2D, portraitTex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      prepared.canvas
    );
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.bindTexture(gl.TEXTURE_2D, null);

    // Prefer half-float fluid simulation when supported, cleanly fall back to RGBA8
    const hasColorFloat = Boolean(gl.getExtension('EXT_color_buffer_float'));
    let useFloat = hasColorFloat;
    let targetA = useFloat
      ? createSimTarget(gl, SIM_WIDTH, SIM_HEIGHT, true)
      : null;
    let targetB = useFloat
      ? createSimTarget(gl, SIM_WIDTH, SIM_HEIGHT, true)
      : null;

    if (!targetA || !targetB) {
      if (targetA) {
        gl.deleteFramebuffer(targetA.fbo);
        gl.deleteTexture(targetA.texture);
      }
      if (targetB) {
        gl.deleteFramebuffer(targetB.fbo);
        gl.deleteTexture(targetB.texture);
      }
      useFloat = false;
      targetA = createSimTarget(gl, SIM_WIDTH, SIM_HEIGHT, false);
      targetB = createSimTarget(gl, SIM_WIDTH, SIM_HEIGHT, false);
    }

    if (!targetA || !targetB) {
      throw new Error('Failed to allocate WebGL2 fluid simulation targets');
    }

    this.isFloatSim = useFloat;
    this.simTargets = [targetA, targetB];

    // Initialize both simulation targets cleanly to zero dye / zero velocity
    for (const target of this.simTargets) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, target.fbo);
      gl.viewport(0, 0, SIM_WIDTH, SIM_HEIGHT);
      if (useFloat) {
        gl.clearColor(0, 0, 0, 1);
      } else {
        gl.clearColor(0.5, 0.5, 0, 1);
      }
      gl.clear(gl.COLOR_BUFFER_BIT);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);

    this.simUniforms = {
      uPrevSim: gl.getUniformLocation(this.simProgram, 'uPrevSim'),
      uTexelSize: gl.getUniformLocation(this.simProgram, 'uTexelSize'),
      uTexAspect: gl.getUniformLocation(this.simProgram, 'uTexAspect'),
      uTime: gl.getUniformLocation(this.simProgram, 'uTime'),
      uDt: gl.getUniformLocation(this.simProgram, 'uDt'),
      uIsFloat: gl.getUniformLocation(this.simProgram, 'uIsFloat'),
      uHover: gl.getUniformLocation(this.simProgram, 'uHover'),
      uCursorUv: gl.getUniformLocation(this.simProgram, 'uCursorUv'),
      uPrevCursorUv: gl.getUniformLocation(this.simProgram, 'uPrevCursorUv'),
      uCursorVel: gl.getUniformLocation(this.simProgram, 'uCursorVel'),
      uClickSplash: gl.getUniformLocation(this.simProgram, 'uClickSplash'),
      uClickUv: gl.getUniformLocation(this.simProgram, 'uClickUv'),
    };

    this.compUniforms = {
      uTexture: gl.getUniformLocation(this.compProgram, 'uTexture'),
      uFluidTex: gl.getUniformLocation(this.compProgram, 'uFluidTex'),
      uAspect: gl.getUniformLocation(this.compProgram, 'uAspect'),
      uTexAspect: gl.getUniformLocation(this.compProgram, 'uTexAspect'),
      uIsFloat: gl.getUniformLocation(this.compProgram, 'uIsFloat'),
    };
  }

  isPointOnPortrait(u: number, v: number): boolean {
    if (u < 0 || u > 1 || v < 0 || v > 1) return false;
    const px = Math.min(this.texW - 1, Math.max(0, Math.floor(u * this.texW)));
    const py = Math.min(
      this.texH - 1,
      Math.max(0, Math.floor((1.0 - v) * this.texH))
    );
    return this.alphaMask[py * this.texW + px] > 0.12;
  }

  render(params: {
    width: number;
    height: number;
    time: number;
    dt: number;
    hover: number;
    cursorU: number;
    cursorV: number;
    prevCursorU: number;
    prevCursorV: number;
    cursorVx: number;
    cursorVy: number;
    clickSplash: number;
    clickU: number;
    clickV: number;
  }) {
    const gl = this.gl;
    const src = this.simTargets[this.simIndex];
    const dst = this.simTargets[1 - this.simIndex];

    // Pass 1: Step ping-pong fluid simulation
    gl.bindFramebuffer(gl.FRAMEBUFFER, dst.fbo);
    gl.viewport(0, 0, SIM_WIDTH, SIM_HEIGHT);
    gl.disable(gl.BLEND);

    gl.useProgram(this.simProgram);
    gl.bindVertexArray(this.vao);

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, src.texture);
    gl.uniform1i(this.simUniforms.uPrevSim, 0);

    gl.uniform2f(
      this.simUniforms.uTexelSize,
      1.0 / SIM_WIDTH,
      1.0 / SIM_HEIGHT
    );
    gl.uniform1f(this.simUniforms.uTexAspect, this.texAspect);
    gl.uniform1f(this.simUniforms.uTime, params.time);
    gl.uniform1f(this.simUniforms.uDt, Math.min(0.05, Math.max(0.004, params.dt)));
    gl.uniform1f(this.simUniforms.uIsFloat, this.isFloatSim ? 1.0 : 0.0);
    gl.uniform1f(this.simUniforms.uHover, params.hover);
    gl.uniform2f(this.simUniforms.uCursorUv, params.cursorU, params.cursorV);
    gl.uniform2f(
      this.simUniforms.uPrevCursorUv,
      params.prevCursorU,
      params.prevCursorV
    );
    gl.uniform2f(this.simUniforms.uCursorVel, params.cursorVx, params.cursorVy);
    gl.uniform1f(this.simUniforms.uClickSplash, params.clickSplash);
    gl.uniform2f(this.simUniforms.uClickUv, params.clickU, params.clickV);

    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

    // Swap simulation ping-pong targets
    this.simIndex = 1 - this.simIndex;

    // Pass 2: Composite crisp portrait + diffused liquid color dye to screen
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, params.width, params.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

    gl.useProgram(this.compProgram);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.portraitTex);
    gl.uniform1i(this.compUniforms.uTexture, 0);

    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, dst.texture);
    gl.uniform1i(this.compUniforms.uFluidTex, 1);

    gl.uniform1f(
      this.compUniforms.uAspect,
      params.width / Math.max(1, params.height)
    );
    gl.uniform1f(this.compUniforms.uTexAspect, this.texAspect);
    gl.uniform1f(this.compUniforms.uIsFloat, this.isFloatSim ? 1.0 : 0.0);

    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.bindVertexArray(null);
  }

  dispose() {
    const gl = this.gl;
    for (const target of this.simTargets) {
      gl.deleteFramebuffer(target.fbo);
      gl.deleteTexture(target.texture);
    }
    gl.deleteTexture(this.portraitTex);
    gl.deleteVertexArray(this.vao);
    gl.deleteProgram(this.simProgram);
    gl.deleteProgram(this.compProgram);
  }
}
