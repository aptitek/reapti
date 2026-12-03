import { solarizedPalette } from '../../tokens/md3.ts';
import { canvasGraphics } from './canvas-lifecycle.ts';
import {
  BLACKHOLE_DISK_ASPECT,
  BLACKHOLE_HORIZON_RADIUS,
  BLACKHOLE_TILT_RAD,
  blackholeSimulation,
  type BlackholePalette,
} from './blackhole-simulation.ts';

const LENS_SPECS = {
  upper: {
    lineWidth: 2.2,
    alpha: 0.7,
    shadowIdx: 1,
    blur: 5,
    cy: -1,
    rx: 37,
    ry: 34,
    start: Math.PI * 0.98,
    end: Math.PI * 2.02,
  },
  lower: {
    lineWidth: 1.6,
    alpha: 0.55,
    shadowIdx: 3,
    blur: 4,
    cy: 1,
    rx: 36,
    ry: 33,
    start: 0.02,
    end: Math.PI * 0.98,
  },
} as const;

const accentAt = (palette: BlackholePalette, idx: number, fb: string): string =>
  palette.accents[idx] ?? fb;

const addStops = (
  grad: CanvasGradient,
  stops: ReadonlyArray<readonly [number, string]>
): CanvasGradient => (
  stops.forEach(([pos, color]) => grad.addColorStop(pos, color)),
  grad
);

function createLensGradient(
  ctx: CanvasRenderingContext2D,
  palette: BlackholePalette
): CanvasGradient {
  const alpha = blackholeSimulation.hexWithAlpha;
  return addStops(ctx.createLinearGradient(-40, -25, 40, -25), [
    [0, alpha(accentAt(palette, 0, solarizedPalette.green), 0.85)],
    [0.35, alpha(accentAt(palette, 1, solarizedPalette.cyan), 0.95)],
    [0.7, alpha(accentAt(palette, 2, solarizedPalette.blue), 0.9)],
    [1, alpha(accentAt(palette, 3, solarizedPalette.magenta), 0.85)],
  ]);
}

function drawLensingArch(
  ctx: CanvasRenderingContext2D,
  palette: BlackholePalette,
  position: 'upper' | 'lower'
): void {
  const s = LENS_SPECS[position];
  ctx.save();
  ctx.rotate(BLACKHOLE_TILT_RAD);
  Object.assign(ctx, {
    lineWidth: s.lineWidth,
    globalAlpha: s.alpha,
    strokeStyle: createLensGradient(ctx, palette),
    shadowColor: accentAt(palette, s.shadowIdx, solarizedPalette.cyan),
    shadowBlur: s.blur,
  });
  ctx.beginPath();
  ctx.ellipse(0, s.cy, s.rx, s.ry, 0, s.start, s.end, false);
  ctx.stroke();
  ctx.restore();
}

function drawPhotonRing(
  ctx: CanvasRenderingContext2D,
  palette: BlackholePalette
): void {
  const r = BLACKHOLE_HORIZON_RADIUS;
  const ringGrad = addStops(ctx.createLinearGradient(-r, -r, r, r), [
    [0, accentAt(palette, 0, solarizedPalette.green)],
    [0.5, accentAt(palette, 1, solarizedPalette.cyan)],
    [1, accentAt(palette, 3, solarizedPalette.magenta)],
  ]);
  Object.assign(ctx, {
    strokeStyle: ringGrad,
    lineWidth: 1.8,
    shadowColor: accentAt(palette, 1, solarizedPalette.cyan),
    shadowBlur: 8,
  });
  ctx.beginPath();
  ctx.arc(0, 0, r + 1.2, 0, Math.PI * 2);
  ctx.stroke();
}

function drawEventHorizon(
  ctx: CanvasRenderingContext2D,
  palette: BlackholePalette
): void {
  const r = BLACKHOLE_HORIZON_RADIUS;
  ctx.save();
  drawPhotonRing(ctx, palette);
  Object.assign(ctx, {
    fillStyle: palette.voidCore,
    shadowColor: palette.coreShadow,
    shadowBlur: 16,
  });
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  canvasGraphics.fillPath(ctx);
  const inner = addStops(ctx.createRadialGradient(0, 0, r * 0.4, 0, 0, r), [
    [0, palette.voidDeep],
    [1, palette.voidRim],
  ]);
  Object.assign(ctx, { fillStyle: inner });
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  canvasGraphics.fillPath(ctx);
  ctx.restore();
}

function drawAccretionRibbons(
  ctx: CanvasRenderingContext2D,
  palette: BlackholePalette,
  timeSec: number
): void {
  const grad = ctx.createLinearGradient(-90, 0, 90, 0);
  [0, 0.35, 0.75, 1].forEach((stop, i) =>
    grad.addColorStop(stop, accentAt(palette, i, palette.voidRim))
  );
  Object.assign(ctx, { lineWidth: 4, strokeStyle: grad });
  ctx.beginPath();
  ctx.ellipse(0, 0, 70, 70 * BLACKHOLE_DISK_ASPECT, 0, -0.12, Math.PI + 0.12);
  ctx.stroke();
  Object.assign(ctx, { lineWidth: 2, lineDashOffset: -timeSec * 24 });
  ctx.setLineDash([10, 5]);
  ctx.beginPath();
  ctx.ellipse(0, 0, 48, 48 * BLACKHOLE_DISK_ASPECT, 0, -0.08, Math.PI + 0.08);
  ctx.stroke();
  ctx.setLineDash([]);
}

export const blackholeHorizon = {
  drawLensingArch,
  drawEventHorizon,
  drawAccretionRibbons,
} as const;
