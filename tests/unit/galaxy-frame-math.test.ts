import { describe, expect, it } from 'vitest';
import { galaxyFrameMath } from '../../src/theme/galaxy-frame-math.ts';
import {
  DEFAULT_GALAXY_PALETTE,
  galaxyShaders,
} from '../../src/theme/galaxy-shaders.ts';

describe('galaxyFrameMath pure GPU uniform precomputation', () => {
  it('detects light vs dark backgrounds and bakes saturation and hue rotation on CPU', () => {
    expect(galaxyFrameMath.isLightBg([0, 0.169, 0.212])).toBe(0);
    expect(galaxyFrameMath.isLightBg([0.992, 0.965, 0.89])).toBe(1);
    expect(galaxyFrameMath.isLightBg([0.5, 0.5, 0.501])).toBe(1);
    expect(galaxyFrameMath.isLightBg([0.5 / 0.299, 0, 0])).toBe(1);
    expect(galaxyFrameMath.isLightBg([0.4, 0.5, 0.5])).toBe(0);
    expect(galaxyFrameMath.isLightBg([0.5, 0.5, 0.49])).toBe(0);

    const cfg = galaxyShaders.resolveGalaxyConfig({
      saturation: 1,
      hueShift: 0,
    });
    const darkBaked = galaxyFrameMath.bakeStarColor(
      [0.8, 0.2, 0.4],
      { ...DEFAULT_GALAXY_PALETTE, starWhite: [1, 0.9, 0.8] },
      cfg
    );
    expect(darkBaked[0]).toBeCloseTo(0.8 + (1 - 0.8) * 0.28, 6);
    expect(darkBaked[1]).toBeCloseTo(0.2 + (0.9 - 0.2) * 0.28, 6);
    expect(darkBaked[2]).toBeCloseTo(0.4 + (0.8 - 0.4) * 0.28, 6);

    const lightPal = {
      ...DEFAULT_GALAXY_PALETTE,
      bg: [0.992, 0.965, 0.89] as const,
    };
    const grayCfg = galaxyShaders.resolveGalaxyConfig({
      saturation: 0,
      hueShift: 0,
    });
    const gray = galaxyFrameMath.bakeStarColor(
      [0.8, 0.4, 0.2],
      lightPal,
      grayCfg
    );
    const expLuma = 0.8 * 0.299 + 0.4 * 0.587 + 0.2 * 0.114;
    expect(gray[0]).toBeCloseTo(expLuma, 6);
    expect(gray[1]).toBeCloseTo(expLuma, 6);
    expect(gray[2]).toBeCloseTo(expLuma, 6);

    const halfSat = galaxyFrameMath.bakeStarColor(
      [0.8, 0.4, 0.2],
      lightPal,
      galaxyShaders.resolveGalaxyConfig({ saturation: 0.5, hueShift: 0.01 })
    );
    expect(halfSat[0]).toBeCloseTo(expLuma + (0.8 - expLuma) * 0.5, 6);
    expect(halfSat[1]).toBeCloseTo(expLuma + (0.4 - expLuma) * 0.5, 6);
    expect(halfSat[2]).toBeCloseTo(expLuma + (0.2 - expLuma) * 0.5, 6);

    const hueCfg = galaxyShaders.resolveGalaxyConfig({
      saturation: 1,
      hueShift: 60,
    });
    const shifted = galaxyFrameMath.bakeStarColor(
      [0.8, 0.3, 0.1],
      lightPal,
      hueCfg
    );
    const rad = (60 * Math.PI) / 180;
    const cs = Math.cos(rad);
    const k = 1 / 3;
    const s = Math.sqrt(k) * Math.sin(rad);
    const a = cs + (1 - cs) * k;
    const b = k * (1 - cs) - s;
    const d = k * (1 - cs) + s;
    expect(shifted[0]).toBeCloseTo(0.8 * a + 0.3 * b + 0.1 * d, 6);
    expect(shifted[1]).toBeCloseTo(0.8 * d + 0.3 * a + 0.1 * b, 6);
    expect(shifted[2]).toBeCloseTo(0.8 * b + 0.3 * d + 0.1 * a, 6);

    const shiftedMid = galaxyFrameMath.bakeStarColor(
      [0.2, 0.5, 0.6],
      lightPal,
      hueCfg
    );
    expect(shiftedMid[0]).toBeCloseTo(0.2 * a + 0.5 * b + 0.6 * d, 6);
    expect(shiftedMid[1]).toBeCloseTo(0.2 * d + 0.5 * a + 0.6 * b, 6);
    expect(shiftedMid[2]).toBeCloseTo(0.2 * b + 0.5 * d + 0.6 * a, 6);
  });

  it('resolves autoCenter, mouse repulsion, and pan offsets deterministically', () => {
    const autoCfg = galaxyShaders.resolveGalaxyConfig({
      autoCenterRepulsion: 2,
      repulsionMode: 'attract',
    });
    expect(
      galaxyFrameMath.resolveRepulsion(
        autoCfg,
        { x: 0.2, y: 0.3, active: 1 },
        2
      )
    ).toEqual({ repK: 0.1, cx: 0, cy: 0, px: 0, py: 0 });

    const mouseCfg = galaxyShaders.resolveGalaxyConfig({
      mouseRepulsion: true,
      repulsionStrength: 2,
      repulsionMode: 'repel',
    });
    const mRep = galaxyFrameMath.resolveRepulsion(
      mouseCfg,
      { x: 0.75, y: 0.25, active: 0.5 },
      2
    );
    expect(mRep.repK).toBeCloseTo(-0.05, 6);
    expect(mRep.cx).toBeCloseTo(0.5, 6);
    expect(mRep.cy).toBeCloseTo(-0.25, 6);

    const panCfg = galaxyShaders.resolveGalaxyConfig({
      mouseRepulsion: false,
    });
    const pan = galaxyFrameMath.resolveRepulsion(
      panCfg,
      { x: 0.8, y: 0.2, active: 0.5 },
      2
    );
    expect(pan.repK).toBe(0);
    expect(pan.px).toBeCloseTo(0.015, 6);
    expect(pan.py).toBeCloseTo(-0.015, 6);
  });

  it('computes depth layer scales, fades, and 2x2 rotation matrices', () => {
    const cfg = galaxyShaders.resolveGalaxyConfig({
      density: 1.5,
      speed: 2,
      rotation: [0, 0],
      rotationSpeed: 0.5,
    });
    const { scales, fades } = galaxyFrameMath.computeLayers(cfg, 0.7);
    const d0 = 1.4 - Math.floor(1.4);
    const d1 = 1 / 3 + 1.4 - Math.floor(1 / 3 + 1.4);
    const d2 = 2 / 3 + 1.4 - Math.floor(2 / 3 + 1.4);
    const sc = (d: number) => (17 + (0.7 - 17) * d) * 1.5;
    const fd = (d: number) => {
      const x = Math.max(0, Math.min(1, (d - 1) / -0.12));
      return d * x * x * (3 - 2 * x);
    };
    expect(scales[0]).toBeCloseTo(sc(d0), 6);
    expect(scales[1]).toBeCloseTo(sc(d1), 6);
    expect(scales[2]).toBeCloseTo(sc(d2), 6);
    expect(fades[0]).toBeCloseTo(fd(d0), 6);
    expect(fades[1]).toBeCloseTo(fd(d1), 6);
    expect(fades[2]).toBeCloseTo(fd(d2), 6);

    const nearEnd = galaxyFrameMath.computeLayers(
      galaxyShaders.resolveGalaxyConfig({ density: 1, speed: 1 }),
      0.94
    );
    expect(nearEnd.fades[0]).toBeCloseTo(fd(0.94), 6);

    const rotZero = galaxyFrameMath.computeRotMatrix(cfg, 0);
    expect(rotZero).toEqual({ m00: 1, m01: 0, m10: -0, m11: 1 });

    const rotBoundary = galaxyFrameMath.computeRotMatrix(
      galaxyShaders.resolveGalaxyConfig({
        rotation: [0, 1e-5],
        rotationSpeed: 0,
      }),
      0
    );
    expect(rotBoundary).toEqual({ m00: 1, m01: 0, m10: -0, m11: 1 });

    const rotCustom = galaxyFrameMath.computeRotMatrix(
      galaxyShaders.resolveGalaxyConfig({
        rotation: [3, 4],
        rotationSpeed: 0.5,
      }),
      1.2
    );
    const ca = Math.cos(0.6);
    const sa = Math.sin(0.6);
    expect(rotCustom.m00).toBeCloseTo(0.6 * ca - 0.8 * sa, 6);
    expect(rotCustom.m01).toBeCloseTo(0.6 * sa + 0.8 * ca, 6);
    expect(rotCustom.m10).toBeCloseTo(-0.6 * sa - 0.8 * ca, 6);
    expect(rotCustom.m11).toBeCloseTo(0.6 * ca - 0.8 * sa, 6);
  });
});
