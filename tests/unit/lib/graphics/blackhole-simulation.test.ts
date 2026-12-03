import { describe, expect, it } from 'vitest';
import {
  BLACKHOLE_DISK_ASPECT,
  BLACKHOLE_HORIZON_RADIUS,
  BLACKHOLE_TILT_RAD,
  DEFAULT_BLACKHOLE_PALETTE,
  DEFAULT_BLACKHOLE_SEED,
  blackholeSimulation,
} from '../../../../src/lib/graphics/blackhole-simulation.ts';
import { solarizedPalette } from '../../../../src/tokens/md3.ts';

describe('blackholeSimulation', () => {
  it('produces deterministic unit hashes in [0, 1)', () => {
    const a = blackholeSimulation.hashUnit(DEFAULT_BLACKHOLE_SEED, 0);
    const b = blackholeSimulation.hashUnit(DEFAULT_BLACKHOLE_SEED, 0);
    const c = blackholeSimulation.hashUnit(DEFAULT_BLACKHOLE_SEED, 1);
    expect(a).toBe(b);
    expect(a).not.toBe(c);
    expect(a).toBeGreaterThanOrEqual(0);
    expect(a).toBeLessThan(1);
    expect(blackholeSimulation.hashUnit(42, 0)).toBeCloseTo(
      0.7831465816125274,
      12
    );
  });

  it('resolves default and custom theme palettes', () => {
    expect(blackholeSimulation.resolveBlackholePalette()).toBe(
      DEFAULT_BLACKHOLE_PALETTE
    );
    const custom = blackholeSimulation.resolveBlackholePalette((name) =>
      name === '--theme-primary'
        ? ' #39ff14 '
        : name === '--theme-scrim'
          ? '#0a001a'
          : ''
    );
    expect(custom.accents[0]).toBe('#39ff14');
    expect(custom.accents[1]).toBe(DEFAULT_BLACKHOLE_PALETTE.accents[1]);
    expect(custom.voidSurface).toBe('#0a001a');
  });

  it('generates deterministic star and dust fields with fallback accents', () => {
    const field = blackholeSimulation.createBlackholeField(
      DEFAULT_BLACKHOLE_PALETTE,
      42
    );
    expect(field.stars).toHaveLength(18);
    expect(field.dust).toHaveLength(320);
    expect(field.stars[0]?.size).toBe(3.8);
    expect(
      blackholeSimulation.createBlackholeField(DEFAULT_BLACKHOLE_PALETTE, 42)
    ).toStrictEqual(field);
    const sparse = blackholeSimulation.createBlackholeField(
      { ...DEFAULT_BLACKHOLE_PALETTE, accents: [] },
      42
    );
    expect(sparse.stars).toHaveLength(18);
    expect(sparse.dust).toHaveLength(320);
    expect(sparse.stars[0]?.color).toBe(solarizedPalette.cyan);
    expect(sparse.dust[0]?.color).toBe(solarizedPalette.magenta);
  });

  it('rotates all particles in the same direction with closer particles rotating faster', () => {
    const seed = 42;
    const pal = DEFAULT_BLACKHOLE_PALETTE;
    const field = blackholeSimulation.createBlackholeField(pal, seed);
    const h = (idx: number) => blackholeSimulation.hashUnit(seed, idx);

    expect(field.stars.every((s) => s.speed > 0)).toBe(true);
    expect(field.dust.every((d) => d.speed > 0)).toBe(true);

    const assertMonotonicSpeed = (
      items: ReadonlyArray<{ readonly radius: number; readonly speed: number }>
    ) => {
      const sorted = [...items].toSorted((a, b) => a.radius - b.radius);
      sorted.slice(1).forEach((curr, idx) => {
        const prev = sorted[idx];
        if (prev && prev.radius < curr.radius) {
          expect(prev.speed).toBeGreaterThan(curr.speed);
        }
      });
    };

    assertMonotonicSpeed(
      field.stars.map((s) => ({ radius: s.radiusX, speed: s.speed }))
    );
    assertMonotonicSpeed(
      field.dust.map((d) => ({ radius: d.distance, speed: d.speed }))
    );

    const s1 = field.stars[1];
    const b1 = 7;
    const rx1 = 62 + h(b1 + 1) * 52;
    expect(s1).toEqual({
      baseAngle: (1 / 18) * Math.PI * 2 + h(b1) * 0.5,
      radiusX: rx1,
      radiusY: 22 + h(b1 + 2) * 18,
      speed: (1.3 / Math.pow(rx1, 0.75)) * 0.038,
      color: pal.accents[1],
      size: 3.8,
      sparklePhase: h(b1 + 5) * Math.PI * 2,
    });
    expect(field.stars[5]?.color).toBe(pal.accents[0]);

    const d1 = field.dust[1];
    const db1 = 1006;
    const dist1 = 28 + h(db1) * 70;
    const idx1 = Math.floor(h(db1 + 3) * pal.accents.length);
    expect(d1).toEqual({
      baseAngle: h(db1 + 1) * Math.PI * 2,
      distance: dist1,
      speed: (1.3 / Math.pow(dist1, 0.75)) * 0.038,
      baseAlpha: 0.2 + h(db1 + 2) * 0.55,
      color: pal.accents[idx1],
      size: 0.7 + h(db1 + 4) * 1.8,
    });
  });

  it('computes responsive scale and resolves config defaults', () => {
    expect(blackholeSimulation.computeBlackholeScale(220, 400)).toBe(1);
    expect(blackholeSimulation.computeBlackholeScale(440, 220)).toBe(1);
    expect(blackholeSimulation.computeBlackholeScale(110, 200)).toBe(0.5);
    expect(BLACKHOLE_TILT_RAD).toBe(-0.38);
    expect(BLACKHOLE_DISK_ASPECT).toBe(0.35);
    expect(BLACKHOLE_HORIZON_RADIUS).toBe(32);

    expect(blackholeSimulation.resolveBlackholeConfig({})).toStrictEqual({
      disableAnimation: false,
      seed: DEFAULT_BLACKHOLE_SEED,
    });
    expect(
      blackholeSimulation.resolveBlackholeConfig({
        disableAnimation: true,
        seed: 7,
      })
    ).toStrictEqual({
      disableAnimation: true,
      seed: 7,
    });
  });
});
