import { blackholeBackdrop } from './blackhole-backdrop.ts';
import { blackholeHorizon } from './blackhole-horizon.ts';
import { canvasGraphics } from './canvas-lifecycle.ts';
import {
  BLACKHOLE_DISK_ASPECT,
  BLACKHOLE_TILT_RAD,
  blackholeSimulation,
  type BlackholeDust,
  type BlackholeField,
  type BlackholePalette,
  type BlackholeSize,
  type BlackholeStar,
} from './blackhole-simulation.ts';

export interface BlackholeFrameInput {
  readonly width: number;
  readonly height: number;
  readonly timeSec: number;
  readonly size: BlackholeSize;
  readonly field: BlackholeField;
  readonly palette: BlackholePalette;
}

type LayerDrawSpec = Readonly<{
  field: BlackholeField;
  ticks: number;
  timeSec: number;
  half: 'back' | 'front';
}>;

const HALF_METRICS = {
  back: {
    visible: (sinA: number) => sinA < 0,
    dustRadius: (size: number) => size * 0.8,
    dustAlphaScale: 0.6,
    starDepth: (sinA: number) => 0.75 + (sinA + 1) * 0.15,
    starAlpha: (twinkle: number) => (0.5 + 0.5 * twinkle) * 0.55,
  },
  front: {
    visible: (sinA: number) => sinA >= 0,
    dustRadius: (size: number, sinA: number) => size * (1 + sinA * 0.3),
    dustAlphaScale: 0.9,
    starDepth: (sinA: number) => 1.0 + sinA * 0.4,
    starAlpha: (twinkle: number) => 0.7 + 0.3 * twinkle,
  },
} as const;

function drawDustParticle(
  ctx: CanvasRenderingContext2D,
  dust: BlackholeDust,
  layer: LayerDrawSpec
): void {
  const m = HALF_METRICS[layer.half];
  const angle = dust.baseAngle + dust.speed * layer.ticks;
  const sinA = Math.sin(angle);
  if (!m.visible(sinA)) return;
  const cosA = Math.cos(angle);
  ctx.beginPath();
  ctx.arc(
    cosA * dust.distance,
    sinA * dust.distance * BLACKHOLE_DISK_ASPECT,
    m.dustRadius(dust.size, sinA),
    0,
    Math.PI * 2
  );
  Object.assign(ctx, {
    fillStyle: dust.color,
    globalAlpha: dust.baseAlpha * (1 - cosA * 0.45) * m.dustAlphaScale,
  });
  canvasGraphics.fillPath(ctx);
}

function drawOrbitStar(
  ctx: CanvasRenderingContext2D,
  star: BlackholeStar,
  layer: LayerDrawSpec
): void {
  const m = HALF_METRICS[layer.half];
  const angle = star.baseAngle + star.speed * layer.ticks;
  const sinA = Math.sin(angle);
  if (!m.visible(sinA)) return;
  const cosA = Math.cos(angle);
  const twinkle = Math.sin(layer.timeSec * 3 + star.sparklePhase);
  blackholeBackdrop.drawFourPointStar(ctx, {
    x: cosA * star.radiusX,
    y: sinA * star.radiusY * BLACKHOLE_DISK_ASPECT,
    size: star.size * m.starDepth(sinA),
    color: star.color,
    alpha: m.starAlpha(twinkle),
  });
}

function drawTiltedLayer(
  ctx: CanvasRenderingContext2D,
  layer: LayerDrawSpec,
  palette?: BlackholePalette
): void {
  ctx.save();
  ctx.rotate(BLACKHOLE_TILT_RAD);
  if (palette)
    blackholeHorizon.drawAccretionRibbons(ctx, palette, layer.timeSec);
  layer.field.dust.forEach((p) => drawDustParticle(ctx, p, layer));
  layer.field.stars.forEach((s) => drawOrbitStar(ctx, s, layer));
  ctx.restore();
}

function drawBlackholeCore(
  ctx: CanvasRenderingContext2D,
  frame: BlackholeFrameInput,
  ticks: number
): void {
  const base = { field: frame.field, ticks, timeSec: frame.timeSec };
  blackholeBackdrop.drawAmbientHalo(ctx, frame.palette);
  blackholeBackdrop.drawLensingArch(ctx, frame.palette, 'upper');
  drawTiltedLayer(ctx, { ...base, half: 'back' });
  blackholeBackdrop.drawEventHorizon(ctx, frame.palette);
  blackholeBackdrop.drawLensingArch(ctx, frame.palette, 'lower');
  drawTiltedLayer(ctx, { ...base, half: 'front' }, frame.palette);
}

function renderBlackholeFrame(
  ctx: CanvasRenderingContext2D,
  frame: BlackholeFrameInput
): void {
  const vp = { width: frame.width, height: frame.height };
  const scale = blackholeSimulation.computeBlackholeScale(
    frame.width,
    frame.height,
    frame.size
  );
  blackholeBackdrop.drawCosmicBackdrop(ctx, vp, frame.palette);
  ctx.save();
  ctx.translate(frame.width / 2, frame.height / 2);
  ctx.scale(scale, scale);
  drawBlackholeCore(ctx, frame, frame.timeSec * 60);
  ctx.restore();
  blackholeBackdrop.drawInnerVignette(ctx, vp, frame.palette);
}

export const blackholeRenderer = {
  drawFourPointStar: blackholeBackdrop.drawFourPointStar,
  renderBlackholeFrame,
} as const;
