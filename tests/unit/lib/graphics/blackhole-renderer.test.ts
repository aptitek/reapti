import { describe, expect, it, vi } from 'vitest';
import { blackholeRenderer } from '../../../../src/lib/graphics/blackhole-renderer.ts';
import {
  BLACKHOLE_DISK_ASPECT,
  BLACKHOLE_HORIZON_RADIUS,
  BLACKHOLE_TILT_RAD,
  DEFAULT_BLACKHOLE_PALETTE,
  blackholeSimulation,
} from '../../../../src/lib/graphics/blackhole-simulation.ts';

function createMockContext2D() {
  const gradient = { addColorStop: vi.fn() };
  const ctx = {
    fillStyle: '' as string | CanvasGradient,
    strokeStyle: '' as string | CanvasGradient,
    shadowColor: '',
    shadowBlur: 0,
    lineWidth: 0,
    lineDashOffset: 0,
    globalAlpha: 1,
    save: vi.fn(),
    restore: vi.fn(),
    translate: vi.fn(),
    scale: vi.fn(),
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
    fillRect: vi.fn(),
    setLineDash: vi.fn(),
    createRadialGradient: vi.fn(() => gradient),
    createLinearGradient: vi.fn(() => gradient),
  };
  return { ctx: ctx as unknown as CanvasRenderingContext2D, raw: ctx };
}

describe('blackholeRenderer', () => {
  it('draws a 4-point concave star with clamped alpha', () => {
    const { ctx, raw } = createMockContext2D();
    blackholeRenderer.drawFourPointStar(ctx, {
      x: 10,
      y: 20,
      size: 4,
      color: '#2aa198',
      alpha: 1.5,
    });
    expect(raw.quadraticCurveTo).toHaveBeenCalledTimes(4);
    expect(raw.closePath).toHaveBeenCalledTimes(1);
    expect(raw.fill).toHaveBeenCalledTimes(1);
    expect(raw.globalAlpha).toBe(1);
  });

  it('renders exact back/front dust and star orbits in a relativistic blackhole frame', () => {
    const { ctx, raw } = createMockContext2D();
    const fillStates: Array<{ fillStyle: unknown; alpha: number }> = [];
    raw.fill.mockImplementation(() => {
      fillStates.push({ fillStyle: raw.fillStyle, alpha: raw.globalAlpha });
    });
    const customField = {
      dust: [
        {
          baseAngle: -Math.PI / 4,
          speed: 0.01,
          distance: 50,
          size: 2,
          color: '#dc322f',
          baseAlpha: 0.8,
        },
        {
          baseAngle: Math.PI / 3,
          speed: 0.01,
          distance: 60,
          size: 3,
          color: '#268bd2',
          baseAlpha: 0.7,
        },
      ],
      stars: [
        {
          baseAngle: -Math.PI / 3,
          speed: 0.01,
          radiusX: 70,
          radiusY: 80,
          size: 4,
          color: '#859900',
          sparklePhase: 0.5,
        },
        {
          baseAngle: Math.PI / 4,
          speed: 0.01,
          radiusX: 90,
          radiusY: 100,
          size: 5,
          color: '#2aa198',
          sparklePhase: 0.2,
        },
      ],
    };
    blackholeRenderer.renderBlackholeFrame(ctx, {
      width: 150,
      height: 210,
      timeSec: 0.25,
      size: 'nano',
      field: customField,
      palette: DEFAULT_BLACKHOLE_PALETTE,
    });
    const ticks = 0.25 * 60;
    const backA = -Math.PI / 4 + 0.01 * ticks;
    const frontA = Math.PI / 3 + 0.01 * ticks;
    expect(raw.translate).toHaveBeenCalledWith(75, 105);
    expect(raw.scale).toHaveBeenCalledWith(1, 1);
    expect(raw.arc).toHaveBeenCalledWith(
      Math.cos(backA) * 50,
      Math.sin(backA) * 50 * BLACKHOLE_DISK_ASPECT,
      2 * 0.8,
      0,
      Math.PI * 2
    );
    expect(raw.arc).toHaveBeenCalledWith(
      Math.cos(frontA) * 60,
      Math.sin(frontA) * 60 * BLACKHOLE_DISK_ASPECT,
      3 * (1 + Math.sin(frontA) * 0.3),
      0,
      Math.PI * 2
    );
    const backDustState = fillStates.find((s) => s.fillStyle === '#dc322f');
    const frontDustState = fillStates.find((s) => s.fillStyle === '#268bd2');
    expect(backDustState?.alpha).toBeCloseTo(
      0.8 * (1 - Math.cos(backA) * 0.45) * 0.6,
      6
    );
    expect(frontDustState?.alpha).toBeCloseTo(
      0.7 * (1 - Math.cos(frontA) * 0.45) * 0.9,
      6
    );
    const backStarA = -Math.PI / 3 + 0.01 * ticks;
    const frontStarA = Math.PI / 4 + 0.01 * ticks;
    const backStarState = fillStates.find((s) => s.fillStyle === '#859900');
    const frontStarState = fillStates.find((s) => s.fillStyle === '#2aa198');
    expect(backStarState?.alpha).toBeCloseTo(
      (0.5 + 0.5 * Math.sin(0.25 * 3 + 0.5)) * 0.55,
      6
    );
    expect(frontStarState?.alpha).toBeCloseTo(
      0.7 + 0.3 * Math.sin(0.25 * 3 + 0.2),
      6
    );
    expect(raw.moveTo).toHaveBeenCalledWith(
      Math.cos(backStarA) * 70,
      Math.sin(backStarA) * 80 * BLACKHOLE_DISK_ASPECT -
        4 * (0.75 + (Math.sin(backStarA) + 1) * 0.15)
    );
    expect(raw.moveTo).toHaveBeenCalledWith(
      Math.cos(frontStarA) * 90,
      Math.sin(frontStarA) * 100 * BLACKHOLE_DISK_ASPECT -
        5 * (1 + Math.sin(frontStarA) * 0.4)
    );
    expect(raw.setLineDash).toHaveBeenCalledWith([10, 5]);
    expect(raw.setLineDash).toHaveBeenCalledWith([]);
    expect(raw.ellipse).toHaveBeenCalledTimes(4);
    expect(raw.quadraticCurveTo).toHaveBeenCalledTimes(8);
    expect(raw.fillRect).toHaveBeenCalledTimes(3);
    expect(raw.fillRect).toHaveBeenNthCalledWith(1, 0, 0, 150, 210);
    expect(raw.fillRect).toHaveBeenNthCalledWith(2, 0, 0, 150, 210);
    expect(raw.fillRect).toHaveBeenNthCalledWith(3, 0, 0, 150, 210);
    expect(raw.save).toHaveBeenCalledTimes(7);
    expect(raw.restore).toHaveBeenCalledTimes(7);
    expect(raw.rotate).toHaveBeenCalledTimes(4);
    expect(raw.rotate).toHaveBeenCalledWith(BLACKHOLE_TILT_RAD);
    expect(raw.arc).toHaveBeenCalledWith(0, 0, 90, 0, Math.PI * 2);
    expect(raw.arc).toHaveBeenCalledWith(
      0,
      0,
      BLACKHOLE_HORIZON_RADIUS,
      0,
      Math.PI * 2
    );
    expect(raw.beginPath).toHaveBeenCalledTimes(13);

    const field = blackholeSimulation.createBlackholeField(
      'nano',
      DEFAULT_BLACKHOLE_PALETTE,
      421337
    );
    blackholeRenderer.renderBlackholeFrame(ctx, {
      width: 150,
      height: 210,
      timeSec: 1.6,
      size: 'nano',
      field,
      palette: DEFAULT_BLACKHOLE_PALETTE,
    });
    expect(raw.quadraticCurveTo).toHaveBeenCalledTimes(
      8 + field.stars.length * 4
    );
  });
});
