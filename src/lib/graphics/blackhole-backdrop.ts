import { solarizedPalette } from '../../tokens/md3.ts';
import { blackholeHorizon } from './blackhole-horizon.ts';
import { canvasGraphics } from './canvas-lifecycle.ts';
import {
  blackholeSimulation,
  type BlackholePalette,
} from './blackhole-simulation.ts';

export interface BlackholeViewport {
  readonly width: number;
  readonly height: number;
}

const accentAt = (palette: BlackholePalette, idx: number, fb: string): string =>
  palette.accents[idx] ?? fb;

function drawDiagonalTexture(
  ctx: CanvasRenderingContext2D,
  vp: BlackholeViewport,
  palette: BlackholePalette
): void {
  const count = Math.ceil((vp.width + vp.height) / 12);
  ctx.save();
  Object.assign(ctx, { strokeStyle: palette.textureLight, lineWidth: 2 });
  ctx.beginPath();
  Array.from({ length: count }, (_, i) => i * 12).forEach((offset) => {
    ctx.moveTo(offset, 0);
    ctx.lineTo(offset - vp.height, vp.height);
  });
  ctx.stroke();
  ctx.restore();
}

function drawCosmicBackdrop(
  ctx: CanvasRenderingContext2D,
  vp: BlackholeViewport,
  palette: BlackholePalette
): void {
  Object.assign(ctx, { fillStyle: palette.voidCore });
  ctx.fillRect(0, 0, vp.width, vp.height);
  const cx = vp.width / 2;
  const cy = vp.height / 2;
  const radius = Math.max(vp.width, vp.height) * 0.72;
  const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
  const magenta = accentAt(palette, 3, solarizedPalette.magenta);
  grad.addColorStop(0, blackholeSimulation.hexWithAlpha(magenta, 0.18));
  grad.addColorStop(
    0.75,
    blackholeSimulation.hexWithAlpha(palette.voidSurface, 0.95)
  );
  grad.addColorStop(1, palette.voidCore);
  Object.assign(ctx, { fillStyle: grad });
  ctx.fillRect(0, 0, vp.width, vp.height);
  drawDiagonalTexture(ctx, vp, palette);
}

function drawInnerVignette(
  ctx: CanvasRenderingContext2D,
  vp: BlackholeViewport,
  palette: BlackholePalette
): void {
  const cx = vp.width / 2;
  const cy = vp.height / 2;
  const outer = Math.max(vp.width, vp.height) * 0.7;
  const vignette = ctx.createRadialGradient(
    cx,
    cy,
    outer * 0.52,
    cx,
    cy,
    outer
  );
  vignette.addColorStop(
    0,
    blackholeSimulation.hexWithAlpha(palette.voidSurface, 0)
  );
  vignette.addColorStop(
    1,
    blackholeSimulation.hexWithAlpha(solarizedPalette.base03, 0.58, 0)
  );
  Object.assign(ctx, { fillStyle: vignette });
  ctx.fillRect(0, 0, vp.width, vp.height);
}

function drawAmbientHalo(
  ctx: CanvasRenderingContext2D,
  palette: BlackholePalette
): void {
  const alpha = blackholeSimulation.hexWithAlpha;
  const grad = ctx.createRadialGradient(0, 0, 8, 0, 0, 90);
  grad.addColorStop(
    0,
    alpha(accentAt(palette, 3, solarizedPalette.magenta), 0.25)
  );
  grad.addColorStop(
    0.45,
    alpha(accentAt(palette, 1, solarizedPalette.cyan), 0.12)
  );
  grad.addColorStop(
    0.8,
    alpha(accentAt(palette, 0, solarizedPalette.green), 0.05)
  );
  grad.addColorStop(1, alpha(palette.voidSurface, 0));
  Object.assign(ctx, { fillStyle: grad });
  ctx.beginPath();
  ctx.arc(0, 0, 90, 0, Math.PI * 2);
  canvasGraphics.fillPath(ctx);
}

export interface StarDrawSpec {
  readonly x: number;
  readonly y: number;
  readonly size: number;
  readonly color: string;
  readonly alpha: number;
}

function drawFourPointStar(
  ctx: CanvasRenderingContext2D,
  spec: StarDrawSpec
): void {
  Object.assign(ctx, {
    globalAlpha: Math.max(0, Math.min(1, spec.alpha)),
    fillStyle: spec.color,
  });
  ctx.beginPath();
  ctx.moveTo(spec.x, spec.y - spec.size);
  ctx.quadraticCurveTo(spec.x, spec.y, spec.x + spec.size, spec.y);
  ctx.quadraticCurveTo(spec.x, spec.y, spec.x, spec.y + spec.size);
  ctx.quadraticCurveTo(spec.x, spec.y, spec.x - spec.size, spec.y);
  ctx.quadraticCurveTo(spec.x, spec.y, spec.x, spec.y - spec.size);
  ctx.closePath();
  canvasGraphics.fillPath(ctx);
}

export const blackholeBackdrop = {
  drawCosmicBackdrop,
  drawInnerVignette,
  drawAmbientHalo,
  drawFourPointStar,
  drawLensingArch: blackholeHorizon.drawLensingArch,
  drawEventHorizon: blackholeHorizon.drawEventHorizon,
} as const;
