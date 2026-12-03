import { solarizedPalette } from '../../tokens/md3.ts';
import {
  DEFAULT_BLACKHOLE_PALETTE,
  blackholePalette,
  type BlackholePalette,
} from './blackhole-palette.ts';

export { DEFAULT_BLACKHOLE_PALETTE, type BlackholePalette };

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
  readonly disableAnimation: boolean;
  readonly seed: number;
}

export const DEFAULT_BLACKHOLE_SEED = 421337;
export const BLACKHOLE_TILT_RAD = -0.38;
export const BLACKHOLE_DISK_ASPECT = 0.35;
export const BLACKHOLE_HORIZON_RADIUS = 32;

const FIELD_SPEC = {
  stars: 18,
  dust: 320,
  starSize: 3.8,
  scaleDivisor: 220,
} as const;

const orbitalSpeed = (radius: number): number =>
  (1.3 / Math.pow(radius, 0.75)) * 0.038;

function hashUnit(seed: number, index: number): number {
  const mixed = Math.imul(
    (seed ^ Math.imul(index + 1, 0x9e3779b1)) >>> 0,
    0x85ebca6b
  );
  const avalanche = Math.imul(mixed ^ (mixed >>> 13), 0xc2b2ae35);
  return ((avalanche ^ (avalanche >>> 16)) >>> 0) / 4294967296;
}

interface FieldCtx {
  readonly palette: BlackholePalette;
  readonly seed: number;
}

function buildStar(index: number, ctx: FieldCtx): BlackholeStar {
  const b = index * 7;
  const radiusX = 62 + hashUnit(ctx.seed, b + 1) * 52;
  return {
    baseAngle:
      (index / FIELD_SPEC.stars) * Math.PI * 2 + hashUnit(ctx.seed, b) * 0.5,
    radiusX,
    radiusY: 22 + hashUnit(ctx.seed, b + 2) * 18,
    speed: orbitalSpeed(radiusX),
    color:
      ctx.palette.accents[index % ctx.palette.accents.length] ??
      solarizedPalette.cyan,
    size: FIELD_SPEC.starSize,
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
    speed: orbitalSpeed(distance),
    baseAlpha: 0.2 + hashUnit(ctx.seed, b + 2) * 0.55,
    color: ctx.palette.accents[idx] ?? solarizedPalette.magenta,
    size: 0.7 + hashUnit(ctx.seed, b + 4) * 1.8,
  };
}

function createBlackholeField(
  palette: BlackholePalette,
  seed = DEFAULT_BLACKHOLE_SEED
): BlackholeField {
  const ctx: FieldCtx = { palette, seed };
  return {
    stars: Array.from({ length: FIELD_SPEC.stars }, (_, i) =>
      buildStar(i, ctx)
    ),
    dust: Array.from({ length: FIELD_SPEC.dust }, (_, i) => buildDust(i, ctx)),
  };
}

const computeBlackholeScale = (w: number, h: number): number =>
  Math.min(w, h) / FIELD_SPEC.scaleDivisor;

const resolveBlackholeConfig = (
  input: Partial<BlackholeConfig>
): BlackholeConfig => ({
  disableAnimation: Boolean(input.disableAnimation),
  seed: input.seed ?? DEFAULT_BLACKHOLE_SEED,
});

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
} as const;
