// Seeded star distribution and geometry shared by both renderers and the validators.
export type ParticleRenderMode = 'normal' | 'skills';

export interface StarLayerSpec {
  id: 'tiny' | 'medium' | 'bright' | 'accent';
  label: string;
  count: number;
  /** Dedicated outer-perimeter subset count from this layer's global budget */
  peripheralCount: number;
  /** Camera distance range [minDepth, maxDepth] along the view frustum */
  minDepth: number;
  maxDepth: number;
  color: string;
  /** RGB palette tuples (0..255) for per-star color variation */
  paletteRgb: readonly [number, number, number][];
  /** Base point size in CSS pixels (used by both WebGL shader and 2D Canvas) */
  baseSizePx: number;
  /** Base alpha/opacity before per-star modulation and twinkle */
  baseOpacity: number;
  /** Screen-space normalized UV drift velocity per second (du/dt, dv/dt) */
  driftU: number;
  driftV: number;
  /** Per-star velocity dispersion around the layer drift vector */
  velocitySpread: number;
  /** Gentle harmonic lateral sway amplitude in UV units */
  swayAmp: number;
  twinkleAmp: number;
  twinkleFreq: number;
  /** 1.0 for 4-point celestial glint shader profile, 0.0 for soft radial star */
  isGlintLayer: number;
  seed: number;
}

/**
 * LIVING ORBIT 2.3 + SMART PARTICLE OCCLUSION — 5,500 Global / 800 Skills Peripheral
 *
 * Calibrated 4-layer cosmic particle architecture sharing a single 5,500-star budget:
 * - Layer 1 (tiny — Tiny Stellar Dust):     4,500 global | 620 Skills outer-perimeter
 * - Layer 2 (medium — Medium Ambient Stars):  800 global | 128 Skills outer-perimeter
 * - Layer 3 (bright — Bright Stars):          150 global |  36 Skills outer-perimeter
 * - Layer 4 (accent — Accent Glints):          50 global |  16 Skills outer-perimeter
 * - Total:                                  5,500 global | 800 Skills outer-perimeter
 */
export const STARFIELD_LAYER_SPECS: readonly StarLayerSpec[] = [
  {
    id: 'tiny',
    label: 'Layer 1 · Tiny Stellar Dust',
    count: 4500,
    peripheralCount: 620,
    minDepth: 1.34,
    maxDepth: 2.24,
    color: '#d8b4fe',
    paletteRgb: [
      [216, 180, 254],
      [196, 181, 253],
      [233, 213, 255],
      [178, 132, 248],
    ],
    baseSizePx: 1.55,
    baseOpacity: 0.48,
    driftU: 0.0028,
    driftV: -0.0017,
    velocitySpread: 0.00095,
    swayAmp: 0.0016,
    twinkleAmp: 0.1,
    twinkleFreq: 0.88,
    isGlintLayer: 0.0,
    seed: 101,
  },
  {
    id: 'medium',
    label: 'Layer 2 · Medium Ambient Stars',
    count: 800,
    peripheralCount: 128,
    minDepth: 1.0,
    maxDepth: 1.66,
    color: '#f3e8ff',
    paletteRgb: [
      [243, 232, 255],
      [233, 213, 255],
      [250, 245, 255],
      [216, 180, 254],
    ],
    baseSizePx: 2.25,
    baseOpacity: 0.64,
    driftU: -0.0041,
    driftV: -0.0025,
    velocitySpread: 0.0013,
    swayAmp: 0.0022,
    twinkleAmp: 0.14,
    twinkleFreq: 1.22,
    isGlintLayer: 0.0,
    seed: 202,
  },
  {
    id: 'bright',
    label: 'Layer 3 · Bright Stars',
    count: 150,
    peripheralCount: 36,
    minDepth: 0.78,
    maxDepth: 1.26,
    color: '#ffffff',
    paletteRgb: [
      [255, 255, 255],
      [245, 243, 255],
      [224, 231, 255],
    ],
    baseSizePx: 3.35,
    baseOpacity: 0.82,
    driftU: 0.0058,
    driftV: -0.0036,
    velocitySpread: 0.0016,
    swayAmp: 0.0029,
    twinkleAmp: 0.2,
    twinkleFreq: 1.65,
    isGlintLayer: 0.0,
    seed: 303,
  },
  {
    id: 'accent',
    label: 'Layer 4 · Accent Glints',
    count: 50,
    peripheralCount: 16,
    minDepth: 0.7,
    maxDepth: 1.14,
    color: '#e9d5ff',
    paletteRgb: [
      [245, 240, 255],
      [233, 213, 255],
      [255, 255, 255],
      [224, 242, 254],
    ],
    baseSizePx: 4.35,
    baseOpacity: 0.88,
    driftU: -0.0048,
    driftV: 0.0031,
    velocitySpread: 0.0014,
    swayAmp: 0.0032,
    twinkleAmp: 0.26,
    twinkleFreq: 2.1,
    isGlintLayer: 1.0,
    seed: 404,
  },
] as const;

export const TOTAL_STARFIELD_COUNT = STARFIELD_LAYER_SPECS.reduce(
  (acc, s) => acc + s.count,
  0
);

export const TOTAL_PERIPHERAL_STARFIELD_COUNT = STARFIELD_LAYER_SPECS.reduce(
  (acc, s) => acc + s.peripheralCount,
  0
);

/** Mix threshold above which central interior stars are fully culled via drawRange */
export const SKILLS_CULL_MIX_THRESHOLD = 0.86;

export interface SkillsRegionMetrics {
  centerU: number;
  centerV: number;
  radiusU: number;
  radiusV: number;
  mix: number;
}

export interface SkillsRegionRectTarget extends SkillsRegionMetrics {
  targetMix: number;
}

export function clamp01(val: number): number {
  return val < 0 ? 0 : val > 1 ? 1 : val;
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / Math.max(1e-5, edge1 - edge0));
  return t * t * (3 - 2 * t);
}

/**
 * Computes normalized Skills atmospheric occlusion bounds and transition target mix
 * from a live DOM bounding rect (`SkillsAtmosphere` / `#skills`).
 */
export function computeSkillsRegionFromRect(
  rect: { left: number; top: number; width: number; height: number } | null,
  viewportWidth = 1440,
  viewportHeight = 900
): SkillsRegionRectTarget {
  const safeW = Math.max(1, viewportWidth);
  const safeH = Math.max(1, viewportHeight);

  if (!rect || rect.width <= 0 || rect.height <= 0) {
    return {
      centerU: 0.5,
      centerV: 0.5,
      radiusU: 0.36,
      radiusV: 0.36,
      mix: 0,
      targetMix: 0,
    };
  }

  const visibleTop = Math.max(0, rect.top);
  const visibleBottom = Math.min(safeH, rect.top + rect.height);
  const visibleHeight = Math.max(0, visibleBottom - visibleTop);

  const visibleLeft = Math.max(0, rect.left);
  const visibleRight = Math.min(safeW, rect.left + rect.width);
  const visibleWidth = Math.max(0, visibleRight - visibleLeft);

  if (visibleHeight <= 0 || visibleWidth <= 0) {
    return {
      centerU: (rect.left + rect.width * 0.5) / safeW,
      centerV: (rect.top + rect.height * 0.52) / safeH,
      radiusU: 0.36,
      radiusV: 0.36,
      mix: 0,
      targetMix: 0,
    };
  }

  const vpFraction = visibleHeight / safeH;
  const secFraction = visibleHeight / rect.height;
  const presence = Math.max(vpFraction, secFraction * 0.9);
  const targetMix = smoothstep(0.14, 0.52, presence);

  const centerU = (rect.left + rect.width * 0.5) / safeW;
  const centerV = (rect.top + rect.height * 0.52) / safeH;

  const isMobile = safeW < 768;
  const radiusU = (rect.width * (isMobile ? 0.39 : 0.35)) / safeW;
  const radiusV = (rect.height * (isMobile ? 0.32 : 0.36)) / safeH;

  return {
    centerU,
    centerV,
    radiusU: Math.max(0.18, radiusU),
    radiusV: Math.max(0.18, radiusV),
    mix: targetMix,
    targetMix,
  };
}

/**
 * Evaluates per-star visibility attenuation factor [0..1] for Mode A, Mode B,
 * and smooth scroll transitions. Matches `STARFIELD_VERTEX_SHADER` identically.
 */
export function computeStarVisibilityFactor(
  u: number,
  v: number,
  isPeripheral: boolean,
  region: SkillsRegionMetrics
): number {
  if (region.mix <= 0.0001) return 1.0;

  const dx = (u - region.centerU) / Math.max(0.05, region.radiusU);
  const dy = (v - region.centerV) / Math.max(0.05, region.radiusV);
  const eDist = Math.hypot(dx, dy);

  // Inside 0.74: completely suppressed behind central planet & radial vortex
  // 0.74 .. 1.14: soft outer-orbital boundary feathering
  // >= 1.14: outer cosmic perimeter
  const coreMask = smoothstep(0.74, 1.14, eDist);

  if (isPeripheral) {
    return 1.0 + (coreMask * 0.88 - 1.0) * region.mix;
  }

  const interiorFade = clamp01(1.0 - region.mix / SKILLS_CULL_MIX_THRESHOLD);
  const earlyCoreSuppression =
    1.0 + (coreMask - 1.0) * smoothstep(0.0, 0.5, region.mix);
  return interiorFade * earlyCoreSuppression;
}

/**
 * Deterministic Halton sequence generator for low-discrepancy quasi-random sampling.
 */
export function halton(index: number, base: number): number {
  let result = 0;
  let f = 1 / base;
  let i = index;
  while (i > 0) {
    result += f * (i % base);
    i = Math.floor(i / base);
    f /= base;
  }
  return result;
}

export interface StarfieldLayerData {
  spec: StarLayerSpec;
  count: number;
  /** Number of pre-partitioned outer-perimeter stars stored in indices [0 .. peripheralCount - 1] */
  peripheralCount: number;
  /** Normalized initial screen coordinates u0, v0 in [0, 1) (length = count * 2) */
  uv0: Float32Array;
  /** Screen-space UV velocity du/dt, dv/dt per second (length = count * 2) */
  velocity: Float32Array;
  /** Camera depth distance d in [minDepth, maxDepth] (length = count) */
  depth: Float32Array;
  /** Per-star pixel size (length = count) */
  sizePx: Float32Array;
  /** Per-star base opacity (length = count) */
  baseOpacity: Float32Array;
  /** Per-star twinkle phase in [0, 2*PI) (length = count) */
  twinklePhase: Float32Array;
  /** Per-star twinkle frequency in rad/s (length = count) */
  twinkleFreq: Float32Array;
  /** Per-star normalized RGB [0..1] for WebGL attributes (length = count * 3) */
  colorNorm: Float32Array;
  /** Per-star palette index for 2D Canvas rendering (length = count) */
  paletteIndex: Uint8Array;
  /** 1.0 for pre-partitioned peripheral stars [0 .. peripheralCount - 1], 0.0 otherwise */
  isPeripheral: Float32Array;
}

/**
 * Stratified 24×16 screen-space micro-grid + Halton quasi-random discrepancy +
 * multi-harmonic organic cosmic clustering field.
 */
const STRATIFIED_MICRO_COLS = 24;
const STRATIFIED_MICRO_ROWS = 16;
const STRATIFIED_MICRO_TOTAL = STRATIFIED_MICRO_COLS * STRATIFIED_MICRO_ROWS; // 384 cells

const LAYER_CELL_STRIDES: Record<StarLayerSpec['id'], number> = {
  tiny: 173,
  medium: 211,
  bright: 137,
  accent: 251,
};

const LAYER_DATA_CACHE = new Map<StarLayerSpec['id'], StarfieldLayerData>();

function computeOrganicClusterOffset(
  u: number,
  v: number,
  seed: number,
  clusterSelector: number
): { du: number; dv: number } {
  const phase = seed * 0.17;
  const waveU =
    Math.sin(v * Math.PI * 4.0 + phase) * 0.011 +
    Math.cos((u * 1.5 + v) * Math.PI * 6.0 - phase) * 0.0065 +
    Math.sin((u - v * 1.3) * Math.PI * 10.0 + clusterSelector * 6.28) * 0.0045;
  const waveV =
    Math.cos(u * Math.PI * 4.0 + phase * 1.3) * 0.011 +
    Math.sin((u - v * 1.5) * Math.PI * 6.0 + phase) * 0.0065 +
    Math.cos((u * 1.3 + v) * Math.PI * 10.0 + clusterSelector * 6.28) * 0.0045;

  return { du: waveU, dv: waveV };
}

type OuterZone = 'left' | 'right' | 'top' | 'bottom' | 'boundary' | 'interior';

function classifyOuterZone(u: number, v: number): OuterZone {
  const dx = (u - 0.5) / 0.35;
  const dy = (v - 0.5) / 0.36;
  const eDist = Math.hypot(dx, dy);

  if (u < 0.19) return 'left';
  if (u > 0.81) return 'right';
  if (v < 0.18) return 'top';
  if (v > 0.82) return 'bottom';
  if (eDist >= 0.88 && eDist <= 1.24) return 'boundary';
  return 'interior';
}

/**
 * Builds deterministic screen-space + frustum-depth particle data shared by both the
 * WebGL renderer (`StarBackground`) and the 2D Canvas fallback (`StarBackground2D`).
 *
 * Pre-partitions `spec.peripheralCount` outer-perimeter stars into the contiguous
 * prefix `[0 .. spec.peripheralCount - 1]` so Skills mode can draw ONLY the peripheral
 * subset via `geometry.setDrawRange(0, peripheralCount)`.
 */
export function generateScreenSpaceStarLayerData(
  spec: StarLayerSpec
): StarfieldLayerData {
  const cached = LAYER_DATA_CACHE.get(spec.id);
  if (
    cached &&
    cached.count === spec.count &&
    cached.peripheralCount === spec.peripheralCount
  ) {
    return cached;
  }

  const n = spec.count;
  const pCount = Math.min(n, spec.peripheralCount);

  const rawUv0 = new Float32Array(n * 2);
  const rawVelocity = new Float32Array(n * 2);
  const rawDepth = new Float32Array(n);
  const rawSizePx = new Float32Array(n);
  const rawBaseOpacity = new Float32Array(n);
  const rawTwinklePhase = new Float32Array(n);
  const rawTwinkleFreq = new Float32Array(n);
  const rawColorNorm = new Float32Array(n * 3);
  const rawPaletteIndex = new Uint8Array(n);

  const zoneBuckets: Record<OuterZone, number[]> = {
    left: [],
    right: [],
    top: [],
    bottom: [],
    boundary: [],
    interior: [],
  };

  const stride = LAYER_CELL_STRIDES[spec.id] || 173;

  for (let i = 0; i < n; i++) {
    const sampleIdx = i + 1 + spec.seed * 1009;
    const h2 = halton(sampleIdx, 2);
    const h3 = halton(sampleIdx, 3);
    const h5 = halton(sampleIdx, 5);
    const h7 = halton(sampleIdx, 7);
    const h11 = halton(sampleIdx, 11);
    const h13 = halton(sampleIdx, 13);

    const cellIdx = (i * stride + spec.seed) % STRATIFIED_MICRO_TOTAL;
    const cellCol = cellIdx % STRATIFIED_MICRO_COLS;
    const cellRow = Math.floor(cellIdx / STRATIFIED_MICRO_COLS);

    const rawU = (cellCol + h2) / STRATIFIED_MICRO_COLS;
    const rawV = (cellRow + h3) / STRATIFIED_MICRO_ROWS;
    const { du, dv } = computeOrganicClusterOffset(rawU, rawV, spec.seed, h5);

    const u0 = (((rawU + du) % 1) + 1) % 1;
    const v0 = (((rawV + dv) % 1) + 1) % 1;

    rawUv0[i * 2] = u0;
    rawUv0[i * 2 + 1] = v0;

    const d = spec.minDepth + (spec.maxDepth - spec.minDepth) * Math.pow(h5, 0.85);
    rawDepth[i] = d;

    const depthSpeedFactor = 1.18 / Math.pow(d, 0.58);
    const vu =
      spec.driftU * depthSpeedFactor + (h7 - 0.5) * 2.0 * spec.velocitySpread;
    const vv =
      spec.driftV * depthSpeedFactor + (h11 - 0.5) * 2.0 * spec.velocitySpread;
    rawVelocity[i * 2] = vu;
    rawVelocity[i * 2 + 1] = vv;

    const sizeVariation = 0.74 + Math.pow(h11, 1.3) * 0.72;
    rawSizePx[i] = spec.baseSizePx * sizeVariation;

    const opacityVariation = 0.66 + h7 * 0.48;
    rawBaseOpacity[i] = Math.min(0.98, spec.baseOpacity * opacityVariation);

    rawTwinklePhase[i] = h13 * Math.PI * 2;
    rawTwinkleFreq[i] = spec.twinkleFreq * (0.76 + h5 * 0.52);

    const pIdx = (i + Math.floor(h7 * 11)) % spec.paletteRgb.length;
    rawPaletteIndex[i] = pIdx;
    const rgb = spec.paletteRgb[pIdx];
    rawColorNorm[i * 3] = rgb[0] / 255;
    rawColorNorm[i * 3 + 1] = rgb[1] / 255;
    rawColorNorm[i * 3 + 2] = rgb[2] / 255;

    zoneBuckets[classifyOuterZone(u0, v0)].push(i);
  }

  // Balanced selection of `pCount` outer-perimeter stars across Left, Right, Top, Bottom & Boundary
  const selectedPeripheral = new Uint8Array(n);
  const peripheralOrder: number[] = [];

  const zoneTargets: readonly [OuterZone, number][] = [
    ['left', Math.round(pCount * 0.24)],
    ['right', Math.round(pCount * 0.24)],
    ['top', Math.round(pCount * 0.21)],
    ['bottom', Math.round(pCount * 0.21)],
    ['boundary', pCount],
  ];

  for (const [zone, quota] of zoneTargets) {
    if (peripheralOrder.length >= pCount) break;
    const bucket = zoneBuckets[zone];
    if (bucket.length === 0) continue;
    const takeCount = Math.min(quota, pCount - peripheralOrder.length, bucket.length);
    for (let k = 0; k < takeCount; k++) {
      // Deterministic stratified pick across the zone bucket
      const pickPos = Math.floor(((k + 0.5) * bucket.length) / takeCount);
      const rawIdx = bucket[pickPos];
      if (!selectedPeripheral[rawIdx]) {
        selectedPeripheral[rawIdx] = 1;
        peripheralOrder.push(rawIdx);
      }
    }
  }

  // Fallback fill from remaining outer zones if rounding left any slack
  const fillZones: readonly OuterZone[] = ['left', 'right', 'top', 'bottom', 'boundary', 'interior'];
  for (const zone of fillZones) {
    if (peripheralOrder.length >= pCount) break;
    for (const rawIdx of zoneBuckets[zone]) {
      if (peripheralOrder.length >= pCount) break;
      if (!selectedPeripheral[rawIdx]) {
        selectedPeripheral[rawIdx] = 1;
        peripheralOrder.push(rawIdx);
      }
    }
  }

  const reorderedIndices: number[] = [...peripheralOrder];
  for (let i = 0; i < n; i++) {
    if (!selectedPeripheral[i]) {
      reorderedIndices.push(i);
    }
  }

  const uv0 = new Float32Array(n * 2);
  const velocity = new Float32Array(n * 2);
  const depth = new Float32Array(n);
  const sizePx = new Float32Array(n);
  const baseOpacity = new Float32Array(n);
  const twinklePhase = new Float32Array(n);
  const twinkleFreq = new Float32Array(n);
  const colorNorm = new Float32Array(n * 3);
  const paletteIndex = new Uint8Array(n);
  const isPeripheral = new Float32Array(n);

  for (let dst = 0; dst < n; dst++) {
    const src = reorderedIndices[dst];
    const isPeriph = dst < pCount;
    isPeripheral[dst] = isPeriph ? 1.0 : 0.0;

    const u = rawUv0[src * 2];
    const v = rawUv0[src * 2 + 1];
    uv0[dst * 2] = u;
    uv0[dst * 2 + 1] = v;

    // Guide outer-margin peripheral stars smoothly along their outer band so
    // Mode B maintains clean dark-margin framing over long sessions while Mode A stays rich
    if (isPeriph) {
      const zone = classifyOuterZone(u, v);
      const speedMag = Math.max(
        0.0014,
        Math.hypot(rawVelocity[src * 2], rawVelocity[src * 2 + 1])
      );
      if (zone === 'left' || zone === 'right') {
        const signV = rawVelocity[src * 2 + 1] >= 0 ? 1 : -1;
        velocity[dst * 2] = (rawVelocity[src * 2] * 0.12);
        velocity[dst * 2 + 1] = signV * speedMag * 0.85;
      } else if (zone === 'top' || zone === 'bottom') {
        const signU = rawVelocity[src * 2] >= 0 ? 1 : -1;
        velocity[dst * 2] = signU * speedMag * 0.85;
        velocity[dst * 2 + 1] = rawVelocity[src * 2 + 1] * 0.12;
      } else {
        // Gentle tangent flow along the outer orbital boundary
        const rx = u - 0.5;
        const ry = v - 0.5;
        const rLen = Math.max(0.05, Math.hypot(rx, ry));
        velocity[dst * 2] = (-ry / rLen) * speedMag * 0.65;
        velocity[dst * 2 + 1] = (rx / rLen) * speedMag * 0.65;
      }
    } else {
      velocity[dst * 2] = rawVelocity[src * 2];
      velocity[dst * 2 + 1] = rawVelocity[src * 2 + 1];
    }

    depth[dst] = rawDepth[src];
    sizePx[dst] = rawSizePx[src];
    baseOpacity[dst] = rawBaseOpacity[src];
    twinklePhase[dst] = rawTwinklePhase[src];
    twinkleFreq[dst] = rawTwinkleFreq[src];
    paletteIndex[dst] = rawPaletteIndex[src];
    colorNorm[dst * 3] = rawColorNorm[src * 3];
    colorNorm[dst * 3 + 1] = rawColorNorm[src * 3 + 1];
    colorNorm[dst * 3 + 2] = rawColorNorm[src * 3 + 2];
  }

  const data: StarfieldLayerData = {
    spec,
    count: n,
    peripheralCount: pCount,
    uv0,
    velocity,
    depth,
    sizePx,
    baseOpacity,
    twinklePhase,
    twinkleFreq,
    colorNorm,
    paletteIndex,
    isPeripheral,
  };

  LAYER_DATA_CACHE.set(spec.id, data);
  return data;
}

/**
 * Generates a 3D world-space position Float32Array (length = spec.count * 3)
 * projected from the screen-space UV + frustum depth model at `timeSec` for `viewportAspect`.
 */
export function generateStratifiedStarLayer(
  spec: StarLayerSpec,
  viewportAspect = 16 / 9,
  timeSec = 0
): Float32Array {
  const data = generateScreenSpaceStarLayerData(spec);
  const positions = new Float32Array(spec.count * 3);
  const tanHalfFov = Math.tan((75 * Math.PI) / 360);
  const cameraZ = 1.0;
  const clampedAspect = Math.max(0.35, Math.min(3.5, viewportAspect));

  for (let i = 0; i < data.count; i++) {
    const u0 = data.uv0[i * 2];
    const v0 = data.uv0[i * 2 + 1];
    const vu = data.velocity[i * 2];
    const vv = data.velocity[i * 2 + 1];
    const d = data.depth[i];
    const phase = data.twinklePhase[i];

    const swayU = Math.sin(timeSec * 0.42 + phase) * spec.swayAmp;
    const swayV = Math.cos(timeSec * 0.36 + phase * 1.3) * spec.swayAmp;

    const u = ((((u0 + vu * timeSec + swayU) % 1) + 1) % 1);
    const v = ((((v0 + vv * timeSec + swayV) % 1) + 1) % 1);

    const halfHeight = d * tanHalfFov;
    const halfWidth = halfHeight * clampedAspect;

    positions[i * 3] = (2 * u - 1) * halfWidth;
    positions[i * 3 + 1] = (1 - 2 * v) * halfHeight;
    positions[i * 3 + 2] = cameraZ - d;
  }

  return positions;
}

/**
 * Delicate Stellar Motion Trails Specification
 * 3 staggered celestial streak slots calibrated so strictly 1–2 subtle trails
 * are visible simultaneously at any moment.
 */
export interface StellarTrailSpec {
  id: number;
  startU: number;
  startV: number;
  dirX: number;
  dirY: number;
  speedUv: number;
  lengthPx: number;
  periodSec: number;
  activeDurationSec: number;
  phaseOffsetSec: number;
  maxOpacity: number;
  colorRgb: [number, number, number];
}

export const STELLAR_TRAIL_SPECS: readonly StellarTrailSpec[] = [
  {
    id: 0,
    startU: 0.16,
    startV: 0.14,
    dirX: 0.88,
    dirY: 0.47,
    speedUv: 0.042,
    lengthPx: 42,
    periodSec: 10.5,
    activeDurationSec: 5.6,
    phaseOffsetSec: 0.5,
    maxOpacity: 0.26,
    colorRgb: [233, 213, 255],
  },
  {
    id: 1,
    startU: 0.84,
    startV: 0.2,
    dirX: -0.84,
    dirY: 0.54,
    speedUv: 0.04,
    lengthPx: 48,
    periodSec: 10.5,
    activeDurationSec: 5.6,
    phaseOffsetSec: 4.0,
    maxOpacity: 0.24,
    colorRgb: [224, 231, 255],
  },
  {
    id: 2,
    startU: 0.24,
    startV: 0.82,
    dirX: 0.91,
    dirY: -0.41,
    speedUv: 0.039,
    lengthPx: 38,
    periodSec: 10.5,
    activeDurationSec: 5.6,
    phaseOffsetSec: 7.5,
    maxOpacity: 0.23,
    colorRgb: [216, 180, 254],
  },
] as const;

export interface ActiveStellarTrailState {
  id: number;
  headU: number;
  headV: number;
  tailU: number;
  tailV: number;
  opacity: number;
  colorRgb: [number, number, number];
}

/**
 * Evaluates active stellar motion trails at `timeSec` for a given viewport `(width, height)`.
 * In Skills mode, trails intersecting the bright central planetary area are cleanly suppressed.
 */
export function evaluateStellarTrails(
  timeSec: number,
  width = 1440,
  height = 900,
  skillsRegion?: SkillsRegionMetrics
): ActiveStellarTrailState[] {
  const active: ActiveStellarTrailState[] = [];
  const safeW = Math.max(320, width);
  const safeH = Math.max(320, height);

  for (let i = 0; i < STELLAR_TRAIL_SPECS.length; i++) {
    const spec = STELLAR_TRAIL_SPECS[i];
    const tCycle = (timeSec + spec.phaseOffsetSec) % spec.periodSec;
    if (tCycle > spec.activeDurationSec) continue;

    const progress = tCycle / spec.activeDurationSec;
    const envelope = Math.sin(progress * Math.PI);
    if (envelope <= 0.02) continue;

    const cycleIndex = Math.floor((timeSec + spec.phaseOffsetSec) / spec.periodSec);
    const cycleShiftU = (cycleIndex * 0.173) % 0.6;
    const cycleShiftV = (cycleIndex * 0.127) % 0.5;

    const baseU = 0.1 + ((spec.startU + cycleShiftU) % 0.8);
    const baseV = 0.1 + ((spec.startV + cycleShiftV) % 0.8);

    const distUv = tCycle * spec.speedUv;
    const headU = baseU + spec.dirX * distUv;
    const headV = baseV + spec.dirY * distUv;

    const lenU = (spec.dirX * spec.lengthPx) / safeW;
    const lenV = (spec.dirY * spec.lengthPx) / safeH;
    const tailU = headU - lenU;
    const tailV = headV - lenV;

    let skillsAttenuation = 1.0;
    if (skillsRegion && skillsRegion.mix > 0.01) {
      const midU = (headU + tailU) * 0.5;
      const midV = (headV + tailV) * 0.5;
      const eDist = Math.hypot(
        (midU - skillsRegion.centerU) / Math.max(0.05, skillsRegion.radiusU),
        (midV - skillsRegion.centerV) / Math.max(0.05, skillsRegion.radiusV)
      );
      const trailMask = smoothstep(0.95, 1.25, eDist);
      skillsAttenuation =
        1.0 + (trailMask * 0.55 - 1.0) * skillsRegion.mix;
      if (skillsAttenuation <= 0.02) continue;
    }

    active.push({
      id: spec.id,
      headU,
      headV,
      tailU,
      tailV,
      opacity: spec.maxOpacity * envelope * skillsAttenuation,
      colorRgb: spec.colorRgb,
    });
  }

  return active;
}

export interface StarfieldCoverageReport {
  layerCounts: Record<StarLayerSpec['id'], number>;
  totalStars: number;
  visibleStars: number;
  gridCols: number;
  gridRows: number;
  gridCells: number[];
  minCellCount: number;
  maxCellCount: number;
  meanCellCount: number;
  emptyCellCount: number;
  cellsWithAtLeast32Count: number;
  cellsWithAtLeast32Pct: number;
  cellsWithAtLeast38Count: number;
  cellsWithAtLeast38Pct: number;
  quadrants: {
    upperLeft: number;
    upperRight: number;
    lowerLeft: number;
    lowerRight: number;
  };
  corners: {
    topLeft: number;
    topRight: number;
    bottomLeft: number;
    bottomRight: number;
  };
  edges: {
    leftEdge: number;
    rightEdge: number;
    topEdge: number;
    bottomEdge: number;
  };
  centerRegion: number;
}

/**
 * Mode A Diagnostics — Full-Screen 5,500-Star Global Environment
 */
export function evaluateStarfieldCoverage(
  width = 1440,
  height = 900,
  timeSec = 0
): StarfieldCoverageReport {
  const aspect = width / height;
  const isPortrait = width < height;
  const gridCols = isPortrait ? 8 : 12;
  const gridRows = isPortrait ? 12 : 8;
  const totalCells = gridCols * gridRows;
  const gridCells = new Array<number>(totalCells).fill(0);

  const tanHalfFov = Math.tan((75 * Math.PI) / 360);
  const cameraZ = 1.0;

  const layerCounts: Record<StarLayerSpec['id'], number> = {
    tiny: 0,
    medium: 0,
    bright: 0,
    accent: 0,
  };
  const quadrants = { upperLeft: 0, upperRight: 0, lowerLeft: 0, lowerRight: 0 };
  const corners = { topLeft: 0, topRight: 0, bottomLeft: 0, bottomRight: 0 };
  const edges = { leftEdge: 0, rightEdge: 0, topEdge: 0, bottomEdge: 0 };
  let centerRegion = 0;
  let visibleStars = 0;

  for (const spec of STARFIELD_LAYER_SPECS) {
    const worldPositions = generateStratifiedStarLayer(spec, aspect, timeSec);
    layerCounts[spec.id] = worldPositions.length / 3;

    for (let i = 0; i < worldPositions.length; i += 3) {
      const worldX = worldPositions[i];
      const worldY = worldPositions[i + 1];
      const worldZ = worldPositions[i + 2];

      const dist = cameraZ - worldZ;
      if (dist <= 0.05) continue;

      const halfHeight = dist * tanHalfFov;
      const halfWidth = halfHeight * aspect;

      const ndcX = worldX / halfWidth;
      const ndcY = worldY / halfHeight;

      if (ndcX < -1.0 || ndcX > 1.0 || ndcY < -1.0 || ndcY > 1.0) continue;

      const nx = Math.min(0.999999, Math.max(0, (ndcX + 1.0) * 0.5));
      const ny = Math.min(0.999999, Math.max(0, (1.0 - ndcY) * 0.5));

      visibleStars++;

      const col = Math.min(gridCols - 1, Math.floor(nx * gridCols));
      const row = Math.min(gridRows - 1, Math.floor(ny * gridRows));
      gridCells[row * gridCols + col]++;

      if (nx < 0.5 && ny < 0.5) quadrants.upperLeft++;
      else if (nx >= 0.5 && ny < 0.5) quadrants.upperRight++;
      else if (nx < 0.5 && ny >= 0.5) quadrants.lowerLeft++;
      else quadrants.lowerRight++;

      if (nx < 0.25 && ny < 0.25) corners.topLeft++;
      if (nx >= 0.75 && ny < 0.25) corners.topRight++;
      if (nx < 0.25 && ny >= 0.75) corners.bottomLeft++;
      if (nx >= 0.75 && ny >= 0.75) corners.bottomRight++;

      if (nx < 0.15) edges.leftEdge++;
      if (nx >= 0.85) edges.rightEdge++;
      if (ny < 0.15) edges.topEdge++;
      if (ny >= 0.85) edges.bottomEdge++;

      if (nx >= 0.3 && nx <= 0.7 && ny >= 0.3 && ny <= 0.7) centerRegion++;
    }
  }

  let minCellCount = Infinity;
  let maxCellCount = 0;
  let emptyCellCount = 0;
  let cellsWithAtLeast32Count = 0;
  let cellsWithAtLeast38Count = 0;

  for (let c = 0; c < totalCells; c++) {
    const cnt = gridCells[c];
    if (cnt < minCellCount) minCellCount = cnt;
    if (cnt > maxCellCount) maxCellCount = cnt;
    if (cnt === 0) emptyCellCount++;
    if (cnt >= 32) cellsWithAtLeast32Count++;
    if (cnt >= 38) cellsWithAtLeast38Count++;
  }

  const totalStars =
    layerCounts.tiny + layerCounts.medium + layerCounts.bright + layerCounts.accent;
  const meanCellCount = parseFloat((visibleStars / totalCells).toFixed(2));
  const cellsWithAtLeast32Pct = parseFloat(
    ((cellsWithAtLeast32Count / totalCells) * 100).toFixed(2)
  );
  const cellsWithAtLeast38Pct = parseFloat(
    ((cellsWithAtLeast38Count / totalCells) * 100).toFixed(2)
  );

  return {
    layerCounts,
    totalStars,
    visibleStars,
    gridCols,
    gridRows,
    gridCells,
    minCellCount: minCellCount === Infinity ? 0 : minCellCount,
    maxCellCount,
    meanCellCount,
    emptyCellCount,
    cellsWithAtLeast32Count,
    cellsWithAtLeast32Pct,
    cellsWithAtLeast38Count,
    cellsWithAtLeast38Pct,
    quadrants,
    corners,
    edges,
    centerRegion,
  };
}

export interface SkillsPeripheralCoverageReport {
  drawnCount: number;
  culledCount: number;
  visibleOuterCount: number;
  coreLeakCount: number;
  layerDrawnCounts: Record<StarLayerSpec['id'], number>;
  outerZones: {
    left: number;
    right: number;
    top: number;
    bottom: number;
    boundary: number;
  };
}

/**
 * Mode B Diagnostics — Skills Peripheral Particle Mode (Precomputed 800-star subset via drawRange)
 */
export function evaluateSkillsPeripheralCoverage(
  width = 1440,
  _height = 900,
  timeSec = 0,
  customRegion?: SkillsRegionMetrics
): SkillsPeripheralCoverageReport {
  const isMobile = width < 768;
  const region: SkillsRegionMetrics = customRegion ?? {
    centerU: 0.5,
    centerV: 0.51,
    radiusU: isMobile ? 0.39 : 0.35,
    radiusV: isMobile ? 0.32 : 0.36,
    mix: 1.0,
  };

  let drawnCount = 0;
  let visibleOuterCount = 0;
  let coreLeakCount = 0;

  const layerDrawnCounts: Record<StarLayerSpec['id'], number> = {
    tiny: 0,
    medium: 0,
    bright: 0,
    accent: 0,
  };
  const outerZones = { left: 0, right: 0, top: 0, bottom: 0, boundary: 0 };

  for (const spec of STARFIELD_LAYER_SPECS) {
    const data = generateScreenSpaceStarLayerData(spec);
    const activeLimit = data.peripheralCount;
    layerDrawnCounts[spec.id] = activeLimit;
    drawnCount += activeLimit;

    for (let i = 0; i < activeLimit; i++) {
      const u0 = data.uv0[i * 2];
      const v0 = data.uv0[i * 2 + 1];
      const vu = data.velocity[i * 2];
      const vv = data.velocity[i * 2 + 1];
      const phase = data.twinklePhase[i];

      const swayU = Math.sin(timeSec * 0.42 + phase) * spec.swayAmp;
      const swayV = Math.cos(timeSec * 0.36 + phase * 1.3) * spec.swayAmp;

      const u = ((((u0 + vu * timeSec + swayU) % 1) + 1) % 1);
      const v = ((((v0 + vv * timeSec + swayV) % 1) + 1) % 1);

      const vis = computeStarVisibilityFactor(u, v, true, region);
      const eDist = Math.hypot(
        (u - region.centerU) / Math.max(0.05, region.radiusU),
        (v - region.centerV) / Math.max(0.05, region.radiusV)
      );

      if (eDist <= 0.72 && vis > 0.01) {
        coreLeakCount++;
      }

      if (vis > 0.05) {
        visibleOuterCount++;
        if (u < 0.22) outerZones.left++;
        if (u > 0.78) outerZones.right++;
        if (v < 0.22) outerZones.top++;
        if (v > 0.78) outerZones.bottom++;
        if (eDist >= 0.76 && eDist <= 1.2) outerZones.boundary++;
      }
    }
  }

  return {
    drawnCount,
    culledCount: TOTAL_STARFIELD_COUNT - drawnCount,
    visibleOuterCount,
    coreLeakCount,
    layerDrawnCounts,
    outerZones,
  };
}
