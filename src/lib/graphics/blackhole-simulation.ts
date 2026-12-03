import { solarizedPalette } from '../../tokens/md3.ts';
import {
  DEFAULT_BLACKHOLE_PALETTE,
  blackholePalette,
  type BlackholePalette,
} from './blackhole-palette.ts';

export { DEFAULT_BLACKHOLE_PALETTE, type BlackholePalette };
export type BlackholeSize = 'nano' | 'medium' | 'full';
export type BlackholeFinish = 'cosmic' | 'filigree' | 'holo' | 'clean';

export interface BlackholeStar {
  readonly baseAngle: number;
  readonly radiusX: number;
  readonly radiusY: number;
  readonly speed: number;
  readonly color: string;
  readonly size: number;
  readonly sparklePhase: number;
}

export interface BlackholeDust {
  readonly baseAngle: number;
  readonly distance: number;
  readonly speed: number;
  readonly baseAlpha: number;
  readonly color: string;
  readonly size: number;
}

export interface BlackholeField {
  readonly stars: readonly BlackholeStar[];
  readonly dust: readonly BlackholeDust[];
}

export interface BlackholeConfig {
  readonly size: BlackholeSize;
  readonly disableAnimation: boolean;
  readonly seed: number;
}

export const DEFAULT_BLACKHOLE_SEED = 421337;
export const BLACKHOLE_TILT_RAD = -0.38;
export const BLACKHOLE_DISK_ASPECT = 0.35;
export const BLACKHOLE_HORIZON_RADIUS = 32;

const SIZE_SPECS = {
  nano: { stars: 6, dust: 100, starSize: 2, scaleDivisor: 150 },
  medium: { stars: 14, dust: 280, starSize: 3.5, scaleDivisor: 270 },
  full: { stars: 22, dust: 420, starSize: 4.5, scaleDivisor: 340 },
} as const;

const FINISH_FLAGS = {
  cosmic: { filigree: true, holo: true },
  filigree: { filigree: true, holo: false },
  holo: { filigree: false, holo: true },
  clean: { filigree: false, holo: false },
} as const;

function hashUnit(seed: number, index: number): number {
  const mixed = Math.imul(
    (seed ^ Math.imul(index + 1, 0x9e3779b1)) >>> 0,
    0x85ebca6b
  );
  const avalanche = Math.imul(mixed ^ (mixed >>> 13), 0xc2b2ae35);
  return ((avalanche ^ (avalanche >>> 16)) >>> 0) / 4294967296;
}

interface FieldCtx {
  readonly size: BlackholeSize;
  readonly palette: BlackholePalette;
  readonly seed: number;
}

function buildStar(index: number, ctx: FieldCtx): BlackholeStar {
  const spec = SIZE_SPECS[ctx.size];
  const b = index * 7;
  const rawSpeed = 0.008 + hashUnit(ctx.seed, b + 3) * 0.012;
  const speed = hashUnit(ctx.seed, b + 4) > 0.5 ? rawSpeed : -rawSpeed;
  return {
    baseAngle: (index / spec.stars) * Math.PI * 2 + hashUnit(ctx.seed, b) * 0.5,
    radiusX: 62 + hashUnit(ctx.seed, b + 1) * 52,
    radiusY: 22 + hashUnit(ctx.seed, b + 2) * 18,
    speed,
    color:
      ctx.palette.accents[index % ctx.palette.accents.length] ??
      solarizedPalette.cyan,
    size: spec.starSize,
    sparklePhase: hashUnit(ctx.seed, b + 5) * Math.PI * 2,
  };
}

function buildDust(index: number, ctx: FieldCtx): BlackholeDust {
  const b = 1000 + index * 6;
  const distance = 28 + hashUnit(ctx.seed, b) * 70;
  const idx = Math.floor(
    hashUnit(ctx.seed, b + 3) * ctx.palette.accents.length
  );
  return {
    baseAngle: hashUnit(ctx.seed, b + 1) * Math.PI * 2,
    distance,
    speed: (1.3 / Math.pow(distance, 0.75)) * 0.038,
    baseAlpha: 0.2 + hashUnit(ctx.seed, b + 2) * 0.55,
    color: ctx.palette.accents[idx] ?? solarizedPalette.magenta,
    size: 0.7 + hashUnit(ctx.seed, b + 4) * 1.8,
  };
}

function createBlackholeField(
  size: BlackholeSize,
  palette: BlackholePalette,
  seed = DEFAULT_BLACKHOLE_SEED
): BlackholeField {
  const spec = SIZE_SPECS[size];
  const ctx: FieldCtx = { size, palette, seed };
  return {
    stars: Array.from({ length: spec.stars }, (_, i) => buildStar(i, ctx)),
    dust: Array.from({ length: spec.dust }, (_, i) => buildDust(i, ctx)),
  };
}

const computeBlackholeScale = (
  w: number,
  h: number,
  size: BlackholeSize
): number => Math.min(w, h) / SIZE_SPECS[size].scaleDivisor;
const resolveBlackholeConfig = (
  input: Partial<BlackholeConfig>
): BlackholeConfig => ({
  size: input.size ?? 'full',
  disableAnimation: Boolean(input.disableAnimation),
  seed: input.seed ?? DEFAULT_BLACKHOLE_SEED,
});
const resolveFinishFlags = (finish: BlackholeFinish = 'cosmic') =>
  FINISH_FLAGS[finish];

export const blackholeSimulation = {
  DEFAULT_BLACKHOLE_SEED,
  DEFAULT_BLACKHOLE_PALETTE,
  BLACKHOLE_TILT_RAD,
  BLACKHOLE_DISK_ASPECT,
  BLACKHOLE_HORIZON_RADIUS,
  hexWithAlpha: blackholePalette.hexWithAlpha,
  hashUnit,
  resolveBlackholePalette: blackholePalette.resolveBlackholePalette,
  createBlackholeField,
  computeBlackholeScale,
  resolveBlackholeConfig,
  resolveFinishFlags,
} as const;
