import { describe, expect, it } from 'vitest';
import { scalarMath } from '../../../../src/lib/math/scalar.ts';

describe('scalarMath', () => {
  it('clamps values, unit intervals, and normalized ratios', () => {
    expect(scalarMath.clamp(-5, 0, 10)).toBe(0);
    expect(scalarMath.clamp(5, 0, 10)).toBe(5);
    expect(scalarMath.clamp(15, 0, 10)).toBe(10);

    expect(scalarMath.clamp01(-0.2)).toBe(0);
    expect(scalarMath.clamp01(0.4)).toBe(0.4);
    expect(scalarMath.clamp01(1.5)).toBe(1);

    expect(scalarMath.clampRatio(50, 0, 100)).toBe(0.5);
    expect(scalarMath.clampRatio(25, 10, 40)).toBe(0.5);
    expect(scalarMath.clampRatio(-10, 0, 100)).toBe(0);
    expect(scalarMath.clampRatio(150, 0, 100)).toBe(1);
    expect(scalarMath.clampRatio(50, 100, 100)).toBe(0);
    expect(scalarMath.clampRatio(150, 100, 100)).toBe(0);
    expect(scalarMath.clampRatio(100, 100, 100)).toBe(0);
    expect(scalarMath.clampRatio(50, 100, 50)).toBe(0);
  });

  it('interpolates linearly and applies easeOutCubic', () => {
    expect(scalarMath.lerp(10, 20, 0)).toBe(10);
    expect(scalarMath.lerp(10, 20, 0.5)).toBe(15);
    expect(scalarMath.lerp(10, 20, 1)).toBe(20);

    expect(scalarMath.easeOutCubic(-1)).toBe(0);
    expect(scalarMath.easeOutCubic(0)).toBe(0);
    expect(scalarMath.easeOutCubic(0.5)).toBe(0.875);
    expect(scalarMath.easeOutCubic(1)).toBe(1);
    expect(scalarMath.easeOutCubic(2)).toBe(1);
  });

  it('rounds to fixed decimals and normalizes negative zero', () => {
    expect(scalarMath.roundTo(3.14159, 3)).toBe(3.142);
    expect(scalarMath.round1(2.34)).toBe(2.3);
    expect(scalarMath.round2(2.346)).toBe(2.35);
    expect(Object.is(scalarMath.round2(-0.001), 0)).toBe(true);
  });

  it('wraps positive modulo, computes shortest angular delta, converts radians, and pads 2 digits', () => {
    expect(scalarMath.wrapMod(-90, 360)).toBe(270);
    expect(scalarMath.wrapMod(450, 360)).toBe(90);
    expect(Object.is(scalarMath.wrapMod(-0, 360), 0)).toBe(true);

    expect(scalarMath.shortestAngleDeg(350, 10)).toBe(20);
    expect(scalarMath.shortestAngleDeg(10, 350)).toBe(-20);
    expect(scalarMath.shortestAngleDeg(0, 90)).toBe(90);
    expect(scalarMath.shortestAngleDeg(0, 180)).toBe(-180);

    expect(scalarMath.round2(scalarMath.degToRad(180))).toBe(3.14);
    expect(scalarMath.round2(scalarMath.radToDeg(Math.PI))).toBe(180);

    expect(scalarMath.pad2(3)).toBe('03');
    expect(scalarMath.pad2(12.9)).toBe('12');

    expect(scalarMath.appendCapped([1, 2], [3, 4], 3)).toEqual([2, 3, 4]);
    expect(scalarMath.appendCapped([1, 2], [3], 5)).toEqual([1, 2, 3]);
    expect(scalarMath.appendCapped([1, 2], [3], 0)).toEqual([]);
  });
});
