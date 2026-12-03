import { describe, expect, it, vi } from 'vitest';
import { blackholeBackdrop } from '../../../../src/lib/graphics/blackhole-backdrop.ts';
import {
  DEFAULT_BLACKHOLE_PALETTE,
  blackholeSimulation,
} from '../../../../src/lib/graphics/blackhole-simulation.ts';
import { solarizedPalette } from '../../../../src/tokens/md3.ts';

function createMockContext2D() {
  const stops: Array<readonly [number, string]> = [];
  const gradient = {
    addColorStop: vi.fn((offset: number, color: string) => {
      stops.push([offset, color]);
    }),
  };
  const fillRectStyles: Array<string | CanvasGradient> = [];
  const ctx = {
    fillStyle: '' as string | CanvasGradient,
    strokeStyle: '' as string | CanvasGradient,
    shadowColor: '',
    shadowBlur: 0,
    lineWidth: 0,
    globalAlpha: 1,
    save: vi.fn(),
    restore: vi.fn(),
    rotate: vi.fn(),
    beginPath: vi.fn(),
    closePath: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
    quadraticCurveTo: vi.fn(),
    arc: vi.fn(),
    ellipse: vi.fn(),
    fill: vi.fn(),
    stroke: vi.fn(),
    fillRect: vi.fn(() => {
      fillRectStyles.push(ctx.fillStyle);
    }),
    createRadialGradient: vi.fn(() => gradient),
    createLinearGradient: vi.fn(() => gradient),
  };
  return {
    ctx: ctx as unknown as CanvasRenderingContext2D,
    raw: ctx,
    gradient,
    fillRectStyles,
    stops,
  };
}

describe('blackholeBackdrop', () => {
  it('draws cosmic backdrop with radial gradient and 45-degree diagonal lines', () => {
    const { ctx, raw, gradient, fillRectStyles, stops } = createMockContext2D();
    const pal = DEFAULT_BLACKHOLE_PALETTE;
    blackholeBackdrop.drawCosmicBackdrop(ctx, { width: 240, height: 336 }, pal);
    expect(raw.fillRect).toHaveBeenCalledWith(0, 0, 240, 336);
    expect(raw.fillRect).toHaveBeenCalledTimes(2);
    expect(fillRectStyles).toEqual([pal.voidCore, gradient]);
    expect(raw.createRadialGradient).toHaveBeenCalledWith(
      120,
      168,
      0,
      120,
      168,
      336 * 0.72
    );
    expect(stops).toEqual([
      [0, blackholeSimulation.hexWithAlpha(pal.accents[3], 0.18)],
      [0.75, blackholeSimulation.hexWithAlpha(pal.voidSurface, 0.95)],
      [1, pal.voidCore],
    ]);
    expect(raw.strokeStyle).toBe(pal.textureLight);
    expect(raw.lineWidth).toBe(2);
    expect(raw.beginPath).toHaveBeenCalledTimes(1);
    expect(raw.stroke).toHaveBeenCalledTimes(1);
    expect(raw.save).toHaveBeenCalledTimes(1);
    expect(raw.restore).toHaveBeenCalledTimes(1);
    expect(raw.moveTo).toHaveBeenCalledTimes(48);
    expect(raw.moveTo).toHaveBeenNthCalledWith(1, 0, 0);
    expect(raw.moveTo).toHaveBeenNthCalledWith(2, 12, 0);
    expect(raw.lineTo).toHaveBeenNthCalledWith(1, -336, 336);
    expect(raw.lineTo).toHaveBeenNthCalledWith(2, 12 - 336, 336);
  });

  it('draws inner vignette, ambient halo, and 4-point star with exact geometry', () => {
    const { ctx, raw, gradient, fillRectStyles, stops } = createMockContext2D();
    const pal = DEFAULT_BLACKHOLE_PALETTE;
    blackholeBackdrop.drawInnerVignette(ctx, { width: 300, height: 420 }, pal);
    const outer = 420 * 0.7;
    expect(raw.createRadialGradient).toHaveBeenCalledWith(
      150,
      210,
      outer * 0.52,
      150,
      210,
      outer
    );
    expect(stops[0]).toEqual([
      0,
      blackholeSimulation.hexWithAlpha(pal.voidSurface, 0),
    ]);
    expect(stops[1]).toEqual([
      1,
      blackholeSimulation.hexWithAlpha(solarizedPalette.base03, 0.58, 0),
    ]);
    expect(raw.fillRect).toHaveBeenCalledWith(0, 0, 300, 420);
    expect(fillRectStyles).toEqual([gradient]);

    raw.fillStyle = '';
    blackholeBackdrop.drawAmbientHalo(ctx, pal);
    expect(raw.fillStyle).toBe(gradient);
    expect(raw.beginPath).toHaveBeenCalledTimes(1);
    expect(raw.createRadialGradient).toHaveBeenCalledWith(0, 0, 8, 0, 0, 90);
    expect(raw.arc).toHaveBeenCalledWith(0, 0, 90, 0, Math.PI * 2);
    expect(stops).toContainEqual([
      0,
      blackholeSimulation.hexWithAlpha(pal.accents[3], 0.25),
    ]);
    expect(stops).toContainEqual([
      0.45,
      blackholeSimulation.hexWithAlpha(pal.accents[1], 0.12),
    ]);
    expect(stops).toContainEqual([
      0.8,
      blackholeSimulation.hexWithAlpha(pal.accents[0], 0.05),
    ]);
    expect(stops).toContainEqual([
      1,
      blackholeSimulation.hexWithAlpha(pal.voidSurface, 0),
    ]);

    blackholeBackdrop.drawAmbientHalo(ctx, { ...pal, accents: [] });
    expect(raw.fill).toHaveBeenCalledTimes(2);
    expect(raw.beginPath).toHaveBeenCalledTimes(2);

    blackholeBackdrop.drawFourPointStar(ctx, {
      x: 10,
      y: 20,
      size: 4,
      color: '#2aa198',
      alpha: -0.5,
    });
    expect(raw.beginPath).toHaveBeenCalledTimes(3);
    expect(raw.globalAlpha).toBe(0);
    expect(raw.fillStyle).toBe('#2aa198');
    expect(raw.moveTo).toHaveBeenCalledWith(10, 16);
    expect(raw.quadraticCurveTo).toHaveBeenCalledWith(10, 20, 14, 20);
    expect(raw.quadraticCurveTo).toHaveBeenCalledWith(10, 20, 10, 24);
    expect(raw.quadraticCurveTo).toHaveBeenCalledWith(10, 20, 6, 20);
    expect(raw.quadraticCurveTo).toHaveBeenCalledWith(10, 20, 10, 16);
    expect(raw.closePath).toHaveBeenCalledTimes(1);
  });

  it('draws upper and lower gravitational lensing arches and event horizon', () => {
    const { ctx, raw } = createMockContext2D();
    blackholeBackdrop.drawLensingArch(ctx, DEFAULT_BLACKHOLE_PALETTE, 'upper');
    blackholeBackdrop.drawLensingArch(ctx, DEFAULT_BLACKHOLE_PALETTE, 'lower');
    expect(raw.ellipse).toHaveBeenCalledTimes(2);
    expect(raw.stroke).toHaveBeenCalledTimes(2);

    blackholeBackdrop.drawEventHorizon(ctx, DEFAULT_BLACKHOLE_PALETTE);
    expect(raw.arc).toHaveBeenCalledTimes(3);
    expect(raw.fill).toHaveBeenCalledTimes(2);
    expect(raw.stroke).toHaveBeenCalledTimes(3);
  });
});
