import { describe, expect, it, vi } from 'vitest';
import { blackholeHorizon } from '../../../../src/lib/graphics/blackhole-horizon.ts';
import {
  BLACKHOLE_DISK_ASPECT,
  BLACKHOLE_HORIZON_RADIUS,
  BLACKHOLE_TILT_RAD,
  DEFAULT_BLACKHOLE_PALETTE,
  blackholeSimulation,
} from '../../../../src/lib/graphics/blackhole-simulation.ts';
import { solarizedPalette } from '../../../../src/tokens/md3.ts';

function createMockCtx() {
  const stops: Array<readonly [number, string]> = [];
  const grad = {
    addColorStop: vi.fn((p: number, c: string) => {
      stops.push([p, c]);
    }),
  };
  const snapshots: Array<Record<string, unknown>> = [];
  const raw = {
    fillStyle: '' as string | CanvasGradient,
    strokeStyle: '' as string | CanvasGradient,
    shadowColor: '',
    shadowBlur: 0,
    lineWidth: 0,
    lineDashOffset: 0,
    globalAlpha: 1,
    save: vi.fn(),
    restore: vi.fn(),
    rotate: vi.fn(),
    beginPath: vi.fn(),
    arc: vi.fn(),
    ellipse: vi.fn(),
    fill: vi.fn(() =>
      snapshots.push({
        fillStyle: raw.fillStyle,
        shadowBlur: raw.shadowBlur,
        shadowColor: raw.shadowColor,
      })
    ),
    stroke: vi.fn(() =>
      snapshots.push({
        lineWidth: raw.lineWidth,
        lineDashOffset: raw.lineDashOffset,
        globalAlpha: raw.globalAlpha,
        shadowBlur: raw.shadowBlur,
        shadowColor: raw.shadowColor,
      })
    ),
    setLineDash: vi.fn(),
    createRadialGradient: vi.fn(() => grad),
    createLinearGradient: vi.fn(() => grad),
  };
  return {
    ctx: raw as unknown as CanvasRenderingContext2D,
    raw,
    grad,
    stops,
    snapshots,
  };
}

describe('blackholeHorizon', () => {
  it('draws lensing arches, event horizon, and accretion ribbons with exact geometry', () => {
    const { ctx, raw, grad, stops, snapshots } = createMockCtx();
    const pal = DEFAULT_BLACKHOLE_PALETTE;
    const r = BLACKHOLE_HORIZON_RADIUS;

    blackholeHorizon.drawLensingArch(ctx, pal, 'upper');
    blackholeHorizon.drawLensingArch(ctx, pal, 'lower');
    blackholeHorizon.drawEventHorizon(ctx, pal);
    blackholeHorizon.drawAccretionRibbons(ctx, {
      palette: pal,
      timeSec: 2,
      half: 'front',
    });
    blackholeHorizon.drawAccretionRibbons(ctx, {
      palette: pal,
      timeSec: 2,
      half: 'back',
    });

    expect(raw.save).toHaveBeenCalledTimes(5);
    expect(raw.restore).toHaveBeenCalledTimes(5);
    expect(raw.rotate).toHaveBeenCalledWith(BLACKHOLE_TILT_RAD);
    expect(raw.createLinearGradient).toHaveBeenCalledWith(-40, -25, 40, -25);
    expect(raw.createLinearGradient).toHaveBeenCalledWith(-r, -r, r, r);
    expect(raw.createLinearGradient).toHaveBeenCalledWith(-90, 0, 90, 0);
    expect(raw.createRadialGradient).toHaveBeenCalledWith(
      0,
      0,
      r * 0.4,
      0,
      0,
      r
    );
    expect(raw.ellipse).toHaveBeenCalledWith(
      0,
      -1,
      37,
      34,
      0,
      Math.PI * 0.98,
      Math.PI * 2.02,
      false
    );
    expect(raw.ellipse).toHaveBeenCalledWith(
      0,
      1,
      36,
      33,
      0,
      -0.02,
      Math.PI * 1.02,
      false
    );
    expect(raw.ellipse).toHaveBeenCalledWith(
      0,
      0,
      70,
      70 * BLACKHOLE_DISK_ASPECT,
      0,
      -0.12,
      Math.PI + 0.12
    );
    expect(raw.ellipse).toHaveBeenCalledWith(
      0,
      0,
      48,
      48 * BLACKHOLE_DISK_ASPECT,
      0,
      -0.08,
      Math.PI + 0.08
    );
    expect(raw.ellipse).toHaveBeenCalledWith(
      0,
      0,
      70,
      70 * BLACKHOLE_DISK_ASPECT,
      0,
      Math.PI - 0.12,
      Math.PI * 2 + 0.12
    );
    expect(raw.ellipse).toHaveBeenCalledWith(
      0,
      0,
      48,
      48 * BLACKHOLE_DISK_ASPECT,
      0,
      Math.PI - 0.08,
      Math.PI * 2 + 0.08
    );
    expect(raw.beginPath).toHaveBeenCalledTimes(9);
    expect(raw.arc).toHaveBeenCalledTimes(3);
    expect(raw.arc).toHaveBeenNthCalledWith(1, 0, 0, r + 1.2, 0, Math.PI * 2);
    expect(raw.arc).toHaveBeenNthCalledWith(2, 0, 0, r, 0, Math.PI * 2);
    expect(raw.arc).toHaveBeenNthCalledWith(3, 0, 0, r, 0, Math.PI * 2);
    expect(raw.setLineDash).toHaveBeenCalledWith([10, 5]);
    expect(raw.setLineDash).toHaveBeenCalledWith([]);
    expect(snapshots[0]).toEqual({
      lineWidth: 2.2,
      lineDashOffset: 0,
      globalAlpha: 0.7,
      shadowBlur: 5,
      shadowColor: pal.accents[1],
    });
    expect(snapshots[1]).toEqual({
      lineWidth: 1.6,
      lineDashOffset: 0,
      globalAlpha: 0.55,
      shadowBlur: 4,
      shadowColor: pal.accents[3],
    });
    expect(snapshots[2]).toEqual({
      lineWidth: 1.8,
      lineDashOffset: 0,
      globalAlpha: 0.55,
      shadowBlur: 8,
      shadowColor: pal.accents[1],
    });
    expect(snapshots[3]).toEqual({
      fillStyle: pal.voidCore,
      shadowBlur: 16,
      shadowColor: pal.coreShadow,
    });
    expect(snapshots[4]).toEqual({
      fillStyle: grad,
      shadowBlur: 16,
      shadowColor: pal.coreShadow,
    });
    expect(snapshots[5]).toEqual({
      lineWidth: 4,
      lineDashOffset: 0,
      globalAlpha: 1,
      shadowBlur: 16,
      shadowColor: pal.coreShadow,
    });
    expect(snapshots[6]).toEqual({
      lineWidth: 2,
      lineDashOffset: -48,
      globalAlpha: 1,
      shadowBlur: 16,
      shadowColor: pal.coreShadow,
    });
    expect(snapshots[7]).toEqual({
      lineWidth: 4,
      lineDashOffset: -48,
      globalAlpha: 0.8,
      shadowBlur: 16,
      shadowColor: pal.coreShadow,
    });
    expect(stops).toContainEqual([
      0,
      blackholeSimulation.hexWithAlpha(pal.accents[0], 0.85),
    ]);
    expect(stops).toContainEqual([
      0.35,
      blackholeSimulation.hexWithAlpha(pal.accents[1], 0.95),
    ]);
    expect(stops).toContainEqual([
      0.7,
      blackholeSimulation.hexWithAlpha(pal.accents[2], 0.9),
    ]);
    expect(stops).toContainEqual([
      1,
      blackholeSimulation.hexWithAlpha(pal.accents[3], 0.85),
    ]);
    expect(stops).toContainEqual([0, pal.voidDeep]);
    expect(stops).toContainEqual([1, pal.voidRim]);
    expect(stops).toContainEqual([0.75, pal.accents[2]]);
  });

  it('falls back cleanly when palette accents array is empty', () => {
    const { ctx, raw, stops } = createMockCtx();
    const sparse = { ...DEFAULT_BLACKHOLE_PALETTE, accents: [] };
    blackholeHorizon.drawLensingArch(ctx, sparse, 'upper');
    blackholeHorizon.drawEventHorizon(ctx, sparse);
    blackholeHorizon.drawAccretionRibbons(ctx, {
      palette: sparse,
      timeSec: 0,
      half: 'front',
    });
    expect(raw.stroke).toHaveBeenCalledTimes(4);
    expect(stops).toContainEqual([0, solarizedPalette.green]);
    expect(stops).toContainEqual([0.5, solarizedPalette.cyan]);
    expect(stops).toContainEqual([1, solarizedPalette.magenta]);
    expect(stops).toContainEqual([0, sparse.voidRim]);
  });
});
