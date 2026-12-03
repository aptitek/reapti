import { describe, expect, it, vi } from 'vitest';
import { drawAccretionRibbons } from '../../../../src/lib/graphics/blackhole-ribbons.ts';
import {
  BLACKHOLE_DISK_ASPECT,
  DEFAULT_BLACKHOLE_PALETTE,
} from '../../../../src/lib/graphics/blackhole-simulation.ts';

describe('blackholeRibbons', () => {
  it('draws full 360-degree accretion ribbons across back and front halves', () => {
    const stops: Array<readonly [number, string]> = [];
    const grad = {
      addColorStop: vi.fn((p: number, c: string) => stops.push([p, c])),
    };
    const ctx = {
      strokeStyle: '' as string | CanvasGradient,
      lineWidth: 0,
      lineDashOffset: 0,
      globalAlpha: 1,
      save: vi.fn(),
      restore: vi.fn(),
      beginPath: vi.fn(),
      ellipse: vi.fn(),
      stroke: vi.fn(),
      setLineDash: vi.fn(),
      createLinearGradient: vi.fn(() => grad),
    };
    const c = ctx as unknown as CanvasRenderingContext2D;
    drawAccretionRibbons(c, {
      palette: DEFAULT_BLACKHOLE_PALETTE,
      timeSec: 1,
      half: 'back',
    });
    expect(ctx.ellipse).toHaveBeenCalledWith(
      0,
      0,
      70,
      70 * BLACKHOLE_DISK_ASPECT,
      0,
      Math.PI - 0.12,
      Math.PI * 2 + 0.12
    );
    drawAccretionRibbons(c, {
      palette: DEFAULT_BLACKHOLE_PALETTE,
      timeSec: 1,
      half: 'front',
    });
    expect(ctx.ellipse).toHaveBeenCalledWith(
      0,
      0,
      48,
      48 * BLACKHOLE_DISK_ASPECT,
      0,
      -0.08,
      Math.PI + 0.08
    );
  });
});
