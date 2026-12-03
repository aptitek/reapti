import { geometryMath } from '../lib/math/geometry';
import { solarizedPalette } from '../tokens/md3';
import { domUtils } from './dom-utils';

export type ConfettiShape = 'square' | 'circle' | 'star';
export type ConfettiSize = Readonly<Record<'width' | 'height', number>>;
export type ConfettiOrigin = Readonly<Partial<Record<'x' | 'y', number>>>;
export type ConfettiContext2D = Pick<
  CanvasRenderingContext2D,
  | 'clearRect'
  | 'beginPath'
  | 'closePath'
  | 'moveTo'
  | 'lineTo'
  | 'arc'
  | 'fillRect'
  | 'setTransform'
>;
type ConfettiNumKey =
  | 'particleCount'
  | 'angle'
  | 'spread'
  | 'startVelocity'
  | 'decay'
  | 'gravity'
  | 'drift'
  | 'ticks'
  | 'scalar'
  | 'zIndex';
export type ConfettiOptions = Readonly<
  Partial<Record<ConfettiNumKey, number>>
> & {
  readonly flat?: boolean;
  readonly origin?: ConfettiOrigin;
  readonly colors?: readonly string[];
  readonly shapes?: readonly ConfettiShape[];
  readonly disableForReducedMotion?: boolean;
};
type ConfettiWorkerFlags = {
  readonly resize?: boolean;
  readonly useWorker?: boolean;
};
export type ConfettiGlobalOptions = ConfettiWorkerFlags & {
  readonly disableForReducedMotion?: boolean;
};
export type ConfettiResolvedOptions = Readonly<
  Record<ConfettiNumKey, number>
> & {
  readonly flat: boolean;
  readonly originX: number;
  readonly originY: number;
  readonly colors: readonly string[];
  readonly shapes: readonly ConfettiShape[];
  readonly disableForReducedMotion: boolean;
};
type ParticleNumKey =
  | 'x'
  | 'y'
  | 'vx'
  | 'vy'
  | 'decay'
  | 'gravity'
  | 'drift'
  | 'wobble'
  | 'wobbleSpeed'
  | 'tiltAngle'
  | 'tiltSpeed'
  | 'scalar'
  | 'tick'
  | 'totalTicks';

export type ConfettiParticle = Readonly<Record<ParticleNumKey, number>> & {
  readonly flat: boolean;
  readonly color: string;
  readonly shape: ConfettiShape;
};

export interface ConfettiRef {
  readonly fire: (options?: ConfettiOptions) => void;
  readonly reset: () => void;
}
export type ConfettiRefProp =
  | ((instance: ConfettiRef | null) => void)
  | { current: ConfettiRef | null }
  | null;
export interface ConfettiCanvasHost {
  width?: number;
  height?: number;
  readonly clientWidth?: number;
  readonly clientHeight?: number;
  readonly parentElement?: Element | null;
  readonly getContext?: (type: '2d') => ConfettiContext2D | null;
}
export const CONFETTI_THEME_VARS = [
  '--theme-primary',
  '--theme-secondary',
  '--theme-tertiary',
  '--theme-error',
  '--theme-warning',
  '--theme-info',
] as const;
export const DEFAULT_CONFETTI_COLORS: readonly string[] = [
  solarizedPalette.blue,
  solarizedPalette.cyan,
  solarizedPalette.violet,
  solarizedPalette.red,
  solarizedPalette.yellow,
  solarizedPalette.green,
] as const;
const DEFAULT_SHAPES: readonly ConfettiShape[] = ['square', 'circle'] as const;
const DEG_TO_RAD = Math.PI / 180;
const TAU = Math.PI * 2;
const num = (v: number | undefined, fb: number): number => v ?? fb;
const flagOn = (v: boolean | undefined): boolean => v ?? true;
const nonEmpty = <T>(items?: readonly T[]): readonly T[] | undefined =>
  items && items.length > 0 ? items : undefined;
const resolveThemeColors = (readVar?: (name: string) => string) => {
  if (!readVar) return DEFAULT_CONFETTI_COLORS;
  const list = CONFETTI_THEME_VARS.map((t) => readVar(t).trim()).filter(
    Boolean
  );
  return nonEmpty(list) ?? DEFAULT_CONFETTI_COLORS;
};
const pickColors = (c?: readonly string[], fb?: readonly string[]) =>
  nonEmpty(c) ?? nonEmpty(fb) ?? DEFAULT_CONFETTI_COLORS;
const resolveOrigin = (o?: ConfettiOrigin) => ({
  originX: domUtils.clamp(num(o?.x, 0.5), 0, 1),
  originY: domUtils.clamp(num(o?.y, 0.5), 0, 1),
});
const resolveOptions = (
  o: ConfettiOptions = {},
  fbColors?: readonly string[]
): ConfettiResolvedOptions => ({
  particleCount: domUtils.clamp(Math.round(num(o.particleCount, 50)), 0, 80),
  angle: num(o.angle, 90),
  spread: Math.max(0, num(o.spread, 45)),
  startVelocity: Math.max(0, num(o.startVelocity, 45)),
  decay: domUtils.clamp(num(o.decay, 0.9), 0.5, 0.999),
  gravity: num(o.gravity, 1),
  drift: num(o.drift, 0),
  flat: Boolean(o.flat),
  ticks: Math.max(1, Math.round(num(o.ticks, 200))),
  ...resolveOrigin(o.origin),
  colors: pickColors(o.colors, fbColors),
  shapes: nonEmpty(o.shapes) ?? DEFAULT_SHAPES,
  scalar: Math.max(0.1, num(o.scalar, 1)),
  zIndex: num(o.zIndex, 100),
  disableForReducedMotion: flagOn(o.disableForReducedMotion),
});

const pickItem = <T>(items: readonly T[], rng: () => number): T =>
  items[Math.floor(rng() * items.length) % items.length];

const createParticle = (
  o: ConfettiResolvedOptions,
  size: ConfettiSize,
  rng: () => number
): ConfettiParticle => {
  const rad = (o.angle + (rng() - 0.5) * o.spread) * DEG_TO_RAD;
  const spd = o.startVelocity * (0.5 + rng() * 0.5);
  return {
    x: o.originX * size.width,
    y: o.originY * size.height,
    vx: Math.cos(rad) * spd * 0.55,
    vy: -Math.sin(rad) * spd * 0.55,
    decay: o.decay,
    gravity: o.gravity * 0.12,
    drift: o.drift * 0.1,
    flat: o.flat,
    wobble: rng() * TAU,
    wobbleSpeed: Math.min(0.11, rng() * 0.1 + 0.05),
    tiltAngle: rng() * TAU,
    tiltSpeed: (rng() - 0.5) * 0.2,
    color: pickItem(o.colors, rng),
    shape: pickItem(o.shapes, rng),
    scalar: o.scalar,
    tick: 0,
    totalTicks: o.ticks,
  };
};

const spawnBurst = (
  o: ConfettiResolvedOptions,
  size: ConfettiSize,
  rng: () => number = Math.random
): readonly ConfettiParticle[] =>
  Array.from({ length: o.particleCount }, () => createParticle(o, size, rng));
const stepParticle = (p: ConfettiParticle): ConfettiParticle => ({
  ...p,
  x: p.x + p.vx + p.drift + Math.cos(p.wobble) * 0.6 * p.scalar,
  y: p.y + p.vy + p.gravity,
  vx: p.vx * p.decay,
  vy: p.vy * p.decay + p.gravity,
  wobble: p.wobble + p.wobbleSpeed,
  tiltAngle: p.tiltAngle + p.tiltSpeed,
  tick: p.tick + 1,
});
const stepParticles = (list: readonly ConfettiParticle[], maxY?: number) =>
  list
    .filter((p) => p.tick < p.totalTicks && (maxY === undefined || p.y <= maxY))
    .map(stepParticle);
const drawStar = (ctx: ConfettiContext2D, r: number): void => {
  ctx.beginPath();
  geometryMath.STAR_VERTICES.forEach((pt, i) =>
    i === 0 ? ctx.moveTo(pt.x * r, pt.y * r) : ctx.lineTo(pt.x * r, pt.y * r)
  );
  ctx.closePath();
  domUtils.call(ctx, 'fill');
};
const drawShape = (ctx: ConfettiContext2D, shape: ConfettiShape, r: number) => {
  if (shape === 'circle') {
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.65, 0, TAU);
    domUtils.call(ctx, 'fill');
    return;
  }
  if (shape === 'star') return drawStar(ctx, r);
  ctx.fillRect(-r, -r * 0.55, r * 2, r * 1.1);
};
const drawParticle = (ctx: ConfettiContext2D, p: ConfettiParticle): void => {
  const cos = Math.cos(p.tiltAngle);
  const sin = Math.sin(p.tiltAngle);
  const sy = p.flat ? 1 : Math.cos(p.wobble);
  const alpha = domUtils.clamp(1 - p.tick / p.totalTicks, 0, 1);
  Reflect.set(ctx, 'globalAlpha', alpha);
  Reflect.set(ctx, 'fillStyle', p.color);
  ctx.setTransform(cos, sin, -sin * sy, cos * sy, p.x, p.y);
  drawShape(ctx, p.shape, 6 * p.scalar);
};
const drawFrame = (
  ctx: ConfettiContext2D,
  size: ConfettiSize,
  list: readonly ConfettiParticle[]
): void => {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, size.width, size.height);
  list.forEach((p) => drawParticle(ctx, p));
  ctx.setTransform(1, 0, 0, 1, 0, 0);
};
export const confettiPhysics = {
  resolveThemeColors,
  resolveOptions,
  createParticle,
  spawnBurst,
  stepParticle,
  stepParticles,
  drawParticle,
  drawFrame,
} as const;
