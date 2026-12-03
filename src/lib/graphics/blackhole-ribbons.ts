import {
  BLACKHOLE_DISK_ASPECT,
  type BlackholePalette,
} from './blackhole-simulation.ts';

export interface AccretionRibbonSpec {
  readonly palette: BlackholePalette;
  readonly timeSec: number;
  readonly half: 'back' | 'front';
}

const RIBBON_ANGLES = {
  back: {
    outerStart: Math.PI - 0.12,
    outerEnd: Math.PI * 2 + 0.12,
    innerStart: Math.PI - 0.08,
    innerEnd: Math.PI * 2 + 0.08,
    alpha: 0.8,
  },
  front: {
    outerStart: -0.12,
    outerEnd: Math.PI + 0.12,
    innerStart: -0.08,
    innerEnd: Math.PI + 0.08,
    alpha: 1,
  },
} as const;

const accentAt = (palette: BlackholePalette, idx: number, fb: string): string =>
  palette.accents[idx] ?? fb;

function strokeRibbonArc(
  ctx: CanvasRenderingContext2D,
  radius: number,
  angles: readonly [number, number]
): void {
  ctx.beginPath();
  ctx.ellipse(
    0,
    0,
    radius,
    radius * BLACKHOLE_DISK_ASPECT,
    0,
    angles[0],
    angles[1]
  );
  ctx.stroke();
}

export function drawAccretionRibbons(
  ctx: CanvasRenderingContext2D,
  spec: AccretionRibbonSpec
): void {
  const { palette, timeSec, half } = spec;
  const arc = RIBBON_ANGLES[half];
  const grad = ctx.createLinearGradient(-90, 0, 90, 0);
  [0, 0.35, 0.75, 1].forEach((stop, i) =>
    grad.addColorStop(stop, accentAt(palette, i, palette.voidRim))
  );
  ctx.save();
  Object.assign(ctx, {
    lineWidth: 4,
    strokeStyle: grad,
    globalAlpha: arc.alpha,
  });
  strokeRibbonArc(ctx, 70, [arc.outerStart, arc.outerEnd]);
  Object.assign(ctx, { lineWidth: 2, lineDashOffset: -timeSec * 24 });
  ctx.setLineDash([10, 5]);
  strokeRibbonArc(ctx, 48, [arc.innerStart, arc.innerEnd]);
  ctx.setLineDash([]);
  ctx.restore();
}
