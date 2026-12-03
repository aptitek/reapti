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

  it('generates size-appropriate deterministic star and dust fields', () => {
    const nano = blackholeSimulation.createBlackholeField(
      'nano',
      DEFAULT_BLACKHOLE_PALETTE,
      42
    );
    const medium = blackholeSimulation.createBlackholeField(
      'medium',
      DEFAULT_BLACKHOLE_PALETTE,
      42
    );
    const full = blackholeSimulation.createBlackholeField(
      'full',
      DEFAULT_BLACKHOLE_PALETTE,
      42
    );
    expect(nano.stars).toHaveLength(6);
    expect(nano.dust).toHaveLength(100);
    expect(medium.stars).toHaveLength(14);
    expect(medium.dust).toHaveLength(280);
    expect(full.stars).toHaveLength(22);
    expect(full.dust).toHaveLength(420);
    expect(full.stars[0]?.size).toBe(4.5);
    expect(medium.stars[0]?.size).toBe(3.5);
    expect(nano.stars[0]?.size).toBe(2);
    expect(
      blackholeSimulation.createBlackholeField(
        'full',
        DEFAULT_BLACKHOLE_PALETTE,
        42
      )
    ).toStrictEqual(full);
    const sparse = blackholeSimulation.createBlackholeField(
      'nano',
      { ...DEFAULT_BLACKHOLE_PALETTE, accents: [] },
      42
    );
    expect(sparse.stars).toHaveLength(6);
    expect(sparse.dust).toHaveLength(100);
    expect(sparse.stars[0]?.color).toBe(solarizedPalette.cyan);
    expect(sparse.dust[0]?.color).toBe(solarizedPalette.magenta);
  });

  it('computes exact orbital parameters for stars and dust particles', () => {
    const seed = 42;
    const pal = DEFAULT_BLACKHOLE_PALETTE;
    const field = blackholeSimulation.createBlackholeField('nano', pal, seed);
    const h = (idx: number) => blackholeSimulation.hashUnit(seed, idx);

    const s1 = field.stars[1];
    const b1 = 7;
    const dir1 = h(b1 + 4) > 0.5 ? 1 : -1;
    expect(s1).toEqual({
      baseAngle: (1 / 6) * Math.PI * 2 + h(b1) * 0.5,
      radiusX: 62 + h(b1 + 1) * 52,
      radiusY: 22 + h(b1 + 2) * 18,
      speed: (0.008 + h(b1 + 3) * 0.012) * dir1,
      color: pal.accents[1],
      size: 2,
      sparklePhase: h(b1 + 5) * Math.PI * 2,
    });

    expect(field.stars[5]?.color).toBe(pal.accents[0]);
    expect(field.stars.map((s) => s.speed > 0)).toEqual(
      Array.from({ length: 6 }, (_, i) => h(i * 7 + 4) > 0.5)
    );
    expect(field.stars.some((s) => s.speed > 0)).toBe(true);
    expect(field.stars.some((s) => s.speed < 0)).toBe(true);

    const exactBoundary = blackholeSimulation.createBlackholeField(
      'nano',
      pal,
      1775472083
    );
    expect(blackholeSimulation.hashUnit(1775472083, 4)).toBe(0.5);
    expect(exactBoundary.stars[0]?.speed).toBeLessThan(0);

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
    expect(field.dust.slice(0, 10).map((d) => d.color)).toEqual(
      Array.from(
        { length: 10 },
        (_, i) =>
          pal.accents[Math.floor(h(1000 + i * 6 + 3) * pal.accents.length)]
      )
    );
  });

  it('computes responsive scale and resolves config defaults', () => {
    expect(blackholeSimulation.computeBlackholeScale(340, 476, 'full')).toBe(1);
    expect(blackholeSimulation.computeBlackholeScale(270, 392, 'medium')).toBe(
      1
    );
    expect(blackholeSimulation.computeBlackholeScale(150, 210, 'nano')).toBe(1);
    expect(BLACKHOLE_TILT_RAD).toBe(-0.38);
    expect(BLACKHOLE_DISK_ASPECT).toBe(0.35);
    expect(BLACKHOLE_HORIZON_RADIUS).toBe(32);

    expect(blackholeSimulation.resolveBlackholeConfig({})).toStrictEqual({
      size: 'full',
      disableAnimation: false,
      seed: DEFAULT_BLACKHOLE_SEED,
    });
    expect(
      blackholeSimulation.resolveBlackholeConfig({
        size: 'nano',
        disableAnimation: true,
        seed: 7,
      })
    ).toStrictEqual({
      size: 'nano',
      disableAnimation: true,
      seed: 7,
    });
  });
});
