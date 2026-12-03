import { describe, expect, it } from 'vitest';
import { geometryMath } from '../../src/lib/math/geometry.ts';
import {
  CONFETTI_THEME_VARS,
  confettiPhysics,
  DEFAULT_CONFETTI_COLORS,
  type ConfettiContext2D,
} from '../../src/theme/confetti-physics.ts';

interface RecordedDraw {
  readonly calls: string[];
  readonly fillStyles: string[];
  readonly alphas: number[];
  readonly movePoints: Array<readonly [number, number]>;
  readonly linePoints: Array<readonly [number, number]>;
  readonly ctx: ConfettiContext2D;
}

function createMockCtx(): RecordedDraw {
  const calls: string[] = [];
  const fillStyles: string[] = [];
  const alphas: number[] = [];
  const movePoints: Array<readonly [number, number]> = [];
  const linePoints: Array<readonly [number, number]> = [];
  const raw = {
    clearRect: (...a: number[]) => calls.push(`clearRect:${a.join(',')}`),
    save: () => calls.push('save'),
    restore: () => calls.push('restore'),
    translate: (x: number, y: number) =>
      calls.push(`translate:${x.toFixed(1)},${y.toFixed(1)}`),
    rotate: (a: number) => calls.push(`rotate:${a.toFixed(2)}`),
    scale: (x: number, y: number) =>
      calls.push(`scale:${x},${Number(y.toFixed(2))}`),
    beginPath: () => calls.push('beginPath'),
    closePath: () => calls.push('closePath'),
    moveTo: (x: number, y: number) => {
      movePoints.push([x, y]);
      calls.push(`moveTo:${x.toFixed(2)},${y.toFixed(2)}`);
    },
    lineTo: (x: number, y: number) => {
      linePoints.push([x, y]);
      calls.push(`lineTo:${x.toFixed(2)},${y.toFixed(2)}`);
    },
    arc: (x: number, y: number, r: number) =>
      calls.push(`arc:${x},${y},${r.toFixed(2)}`),
    fillRect: (...a: number[]) =>
      calls.push(
        `fillRect:${a[0]},${a[1].toFixed(2)},${a[2]},${a[3].toFixed(2)}`
      ),
    fill: () => calls.push('fill'),
    setTransform: (...a: number[]) =>
      calls.push(
        `setTransform:${a.map((n) => Number(n.toFixed(3))).join(',')}`
      ),
    set fillStyle(v: string) {
      fillStyles.push(v);
    },
    set globalAlpha(v: number) {
      alphas.push(Number(v.toFixed(2)));
    },
  };
  return {
    calls,
    fillStyles,
    alphas,
    movePoints,
    linePoints,
    ctx: raw as unknown as ConfettiContext2D,
  };
}

describe('confettiPhysics', () => {
  it('resolves theme CSS color tokens with fallback to DEFAULT_CONFETTI_COLORS', () => {
    expect(CONFETTI_THEME_VARS).toEqual([
      '--theme-primary',
      '--theme-secondary',
      '--theme-tertiary',
      '--theme-error',
      '--theme-warning',
      '--theme-info',
    ]);
    expect(confettiPhysics.resolveThemeColors(undefined)).toEqual(
      DEFAULT_CONFETTI_COLORS
    );
    expect(confettiPhysics.resolveThemeColors(() => '   ')).toEqual(
      DEFAULT_CONFETTI_COLORS
    );

    const customTheme: Readonly<Record<string, string>> = {
      '--theme-primary': ' #ff00aa ',
      '--theme-secondary': '#00ffcc',
      '--theme-tertiary': '',
    };
    expect(
      confettiPhysics.resolveThemeColors((t) => customTheme[t] ?? '')
    ).toEqual(['#ff00aa', '#00ffcc']);
  });

  it('resolves options with clamping, defaults, and color/shape precedence', () => {
    const defaults = confettiPhysics.resolveOptions();
    expect(defaults).toEqual({
      particleCount: 50,
      angle: 90,
      spread: 45,
      startVelocity: 45,
      decay: 0.9,
      gravity: 1,
      drift: 0,
      flat: false,
      ticks: 200,
      originX: 0.5,
      originY: 0.5,
      colors: DEFAULT_CONFETTI_COLORS,
      shapes: ['square', 'circle'],
      scalar: 1,
      zIndex: 100,
      disableForReducedMotion: true,
    });

    const themeColors = ['#111111', '#222222'];
    const withTheme = confettiPhysics.resolveOptions(
      {
        particleCount: -5,
        angle: 60,
        spread: -10,
        startVelocity: -4,
        decay: 2,
        gravity: 0.5,
        drift: 1.5,
        flat: true,
        ticks: 0,
        origin: { x: 2, y: -1 },
        colors: [],
        shapes: [],
        scalar: 0,
        zIndex: 42,
        disableForReducedMotion: false,
      },
      themeColors
    );
    expect(withTheme.particleCount).toBe(0);
    const capped = confettiPhysics.resolveOptions({ particleCount: 9999 });
    expect(capped.particleCount).toBe(80);
    expect(withTheme.angle).toBe(60);
    expect(withTheme.spread).toBe(0);
    expect(withTheme.startVelocity).toBe(0);
    expect(withTheme.decay).toBe(0.999);
    expect(withTheme.gravity).toBe(0.5);
    expect(withTheme.drift).toBe(1.5);
    expect(withTheme.flat).toBe(true);
    expect(withTheme.ticks).toBe(1);
    expect(withTheme.originX).toBe(1);
    expect(withTheme.originY).toBe(0);
    expect(withTheme.colors).toEqual(themeColors);
    expect(withTheme.shapes).toEqual(['square', 'circle']);
    expect(withTheme.scalar).toBe(0.1);
    expect(withTheme.zIndex).toBe(42);
    expect(withTheme.disableForReducedMotion).toBe(false);

    const explicit = confettiPhysics.resolveOptions(
      { colors: ['#abcdef'], shapes: ['star'], decay: 0.1 },
      themeColors
    );
    expect(explicit.colors).toEqual(['#abcdef']);
    expect(explicit.shapes).toEqual(['star']);
    expect(explicit.decay).toBe(0.5);
  });

  it('spawns deterministic bursts and steps particles immutably until expiry', () => {
    const opts = confettiPhysics.resolveOptions({
      particleCount: 3,
      angle: 90,
      spread: 0,
      startVelocity: 40,
      decay: 0.9,
      gravity: 1,
      drift: 2,
      ticks: 2,
      origin: { x: 0.5, y: 0.5 },
      colors: ['#ff0000'],
      shapes: ['square'],
      scalar: 1,
    });
    const burst = confettiPhysics.spawnBurst(
      opts,
      { width: 200, height: 100 },
      () => 0.5
    );
    expect(burst).toHaveLength(3);
    expect(burst[0].x).toBe(100);
    expect(burst[0].y).toBe(50);
    expect(burst[0].vx).toBeCloseTo(0, 6);
    expect(burst[0].vy).toBeCloseTo(-16.5, 6);
    expect(burst[0].tick).toBe(0);
    expect(burst[0].wobbleSpeed).toBeCloseTo(0.1, 6);
    expect(burst[0].color).toBe('#ff0000');

    const step1 = confettiPhysics.stepParticles(burst);
    expect(step1).toHaveLength(3);
    expect(step1[0].tick).toBe(1);
    expect(step1[0].y).toBeCloseTo(33.62, 4);
    expect(step1[0].vy).toBeCloseTo(-14.73, 4);
    expect(step1[0].x).toBeCloseTo(99.6, 4);

    const step2 = confettiPhysics.stepParticles(step1);
    expect(step2).toHaveLength(3);
    expect(step2[0].tick).toBe(2);

    const step3 = confettiPhysics.stepParticles(step2);
    expect(step3).toHaveLength(0);

    const defaultRngBurst = confettiPhysics.spawnBurst(opts, {
      width: 100,
      height: 100,
    });
    expect(defaultRngBurst).toHaveLength(3);

    // Non-axis-aligned kinematics with scalar != 1 and rng != 0.5
    const angledOpts = confettiPhysics.resolveOptions({
      particleCount: 1,
      angle: 45,
      spread: 40,
      startVelocity: 40,
      decay: 0.8,
      gravity: 2,
      drift: 5,
      ticks: 10,
      origin: { x: 0.25, y: 0.75 },
      colors: ['#111111', '#222222', '#333333'],
      shapes: ['square', 'circle', 'star'],
      scalar: 2,
    });
    const angled = confettiPhysics.createParticle(
      angledOpts,
      { width: 200, height: 100 },
      () => 0.75
    );
    expect(angled.color).toBe('#333333');
    expect(angled.shape).toBe('star');
    expect(angled.wobbleSpeed).toBe(0.11);
    expect(angled.tiltSpeed).toBeCloseTo(0.05, 6);
    expect(angled.wobble).toBeCloseTo(0.75 * Math.PI * 2, 6);
    expect(angled.tiltAngle).toBeCloseTo(0.75 * Math.PI * 2, 6);
    const expectedRad = ((45 + 0.25 * 40) * Math.PI) / 180;
    const expectedSpeed = 40 * (0.5 + 0.75 * 0.5);
    expect(angled.vx).toBeCloseTo(
      Math.cos(expectedRad) * expectedSpeed * 0.55,
      6
    );
    expect(angled.vy).toBeCloseTo(
      -Math.sin(expectedRad) * expectedSpeed * 0.55,
      6
    );

    const stepped = confettiPhysics.stepParticle(angled);
    expect(stepped.vx).toBeCloseTo(angled.vx * 0.8, 6);
    expect(stepped.vy).toBeCloseTo(angled.vy * 0.8 + 0.24, 6);
    expect(stepped.x).toBeCloseTo(
      angled.x + angled.vx + 0.5 + Math.cos(angled.wobble) * 0.6 * 2,
      6
    );
    expect(stepped.wobble).toBeCloseTo(angled.wobble + 0.11, 6);
    expect(stepped.tiltAngle).toBeCloseTo(angled.tiltAngle + 0.05, 6);

    const cosNonZero = confettiPhysics.stepParticle({ ...angled, wobble: 0 });
    expect(cosNonZero.x).toBeCloseTo(angled.x + angled.vx + 0.5 + 1.2, 6);
  });

  it('draws square, circle, and star particles with flat and 3D wobble scaling', () => {
    const rec = createMockCtx();
    const baseOpts = confettiPhysics.resolveOptions({
      particleCount: 1,
      ticks: 10,
      colors: ['#268bd2'],
      shapes: ['square'],
    });
    const square = {
      ...confettiPhysics.createParticle(
        baseOpts,
        { width: 100, height: 100 },
        () => 0.25
      ),
      shape: 'square' as const,
      scalar: 2,
      tiltAngle: Math.PI / 6,
      wobble: Math.PI / 3,
      tick: 0,
    };
    const circle = { ...square, shape: 'circle' as const, flat: true, tick: 5 };
    const star = { ...square, shape: 'star' as const, tick: 2 };

    expect(confettiPhysics.stepParticles([square], square.y)).toHaveLength(1);
    expect(confettiPhysics.stepParticles([square], square.y - 1)).toHaveLength(
      0
    );

    confettiPhysics.drawFrame(rec.ctx, { width: 100, height: 100 }, [
      square,
      circle,
      star,
    ]);

    expect(rec.calls[0]).toBe('setTransform:1,0,0,1,0,0');
    expect(rec.calls[1]).toBe('clearRect:0,0,100,100');
    expect(rec.fillStyles).toEqual(['#268bd2', '#268bd2', '#268bd2']);
    expect(rec.alphas).toEqual([1, 0.5, 0.8]);
    expect(rec.calls).toContain('setTransform:0.866,0.5,-0.25,0.433,50,50');
    expect(rec.calls).toContain('setTransform:0.866,0.5,-0.5,0.866,50,50');
    expect(rec.calls).toContain('fillRect:-12,-6.60,24,13.20');
    expect(rec.calls).toContain('arc:0,0,7.80');
    expect(rec.calls.filter((c) => c === 'beginPath')).toHaveLength(2);
    expect(rec.calls).toContain('closePath');
    expect(rec.movePoints[0]).toEqual([
      geometryMath.STAR_VERTICES[0].x * 12,
      geometryMath.STAR_VERTICES[0].y * 12,
    ]);
    expect(rec.linePoints[0]).toEqual([
      geometryMath.STAR_VERTICES[1].x * 12,
      geometryMath.STAR_VERTICES[1].y * 12,
    ]);
    expect(rec.calls.filter((c) => c.startsWith('lineTo:'))).toHaveLength(9);
    expect(rec.calls.filter((c) => c === 'fill')).toHaveLength(2);
    expect(rec.calls.filter((c) => c.startsWith('setTransform:'))).toHaveLength(
      5
    );
    expect(rec.calls[rec.calls.length - 1]).toBe('setTransform:1,0,0,1,0,0');

    const squareOnly = createMockCtx();
    confettiPhysics.drawParticle(squareOnly.ctx, square);
    expect(squareOnly.calls).toContain('fillRect:-12,-6.60,24,13.20');
    expect(squareOnly.calls).not.toContain('closePath');
  });
});
