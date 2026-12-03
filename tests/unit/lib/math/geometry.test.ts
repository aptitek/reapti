import { describe, expect, it } from 'vitest';
import { geometryMath } from '../../../../src/lib/math/geometry.ts';

describe('geometryMath', () => {
  it('converts polar and cartesian coordinates with optional angular offset', () => {
    expect(geometryMath.polarToCartesian({ cx: 50, cy: 50 }, 10, 0)).toEqual({
      x: 60,
      y: 50,
    });
    expect(
      geometryMath.polarToCartesian(
        { cx: 120, cy: 120, offsetDeg: -90 },
        100,
        0
      )
    ).toEqual({ x: 120, y: 20 });
    expect(
      geometryMath.polarToCartesian(
        { cx: 120, cy: 120, offsetDeg: -90 },
        100,
        90
      )
    ).toEqual({ x: 220, y: 120 });

    expect(geometryMath.cartesianToAngleDeg(10, 0)).toBe(0);
    expect(geometryMath.cartesianToAngleDeg(0, 10)).toBe(90);
    expect(geometryMath.cartesianToAngleDeg(0, -10, -90)).toBe(0);
  });

  it('maps pointer coordinates to local and clamped normalized [0, 1] space', () => {
    const rect = { left: 10, top: 20, width: 100, height: 200 };
    expect(geometryMath.pointerToLocal(rect, 35, 70)).toEqual({ x: 25, y: 50 });
    expect(geometryMath.pointerToNormalized(rect, 35, 70)).toEqual({
      x: 0.25,
      y: 0.25,
    });
    expect(geometryMath.pointerToNormalized(rect, -50, 500)).toEqual({
      x: 0,
      y: 1,
    });
    expect(
      geometryMath.pointerToNormalized(
        { left: 0, top: 0, width: 0, height: 0 },
        5,
        5
      )
    ).toEqual({ x: 0.5, y: 0.5 });
  });

  it('checks non-zero rects and closed intervals', () => {
    expect(
      geometryMath.isNonZeroRect({ left: 0, top: 0, width: 10, height: 10 })
    ).toBe(true);
    expect(
      geometryMath.isNonZeroRect({ left: 0, top: 0, width: 0, height: 10 })
    ).toBe(false);
    expect(
      geometryMath.isNonZeroRect({ left: 0, top: 0, width: 10, height: 0 })
    ).toBe(false);

    expect(geometryMath.isInRange(5, 0, 10)).toBe(true);
    expect(geometryMath.isInRange(0, 0, 10)).toBe(true);
    expect(geometryMath.isInRange(10, 0, 10)).toBe(true);
    expect(geometryMath.isInRange(-1, 0, 10)).toBe(false);
    expect(geometryMath.isInRange(11, 0, 10)).toBe(false);
  });

  it('defines 10 alternating outer and inner vertices for a 5-point star', () => {
    expect(geometryMath.STAR_VERTICES).toHaveLength(10);
    expect(geometryMath.STAR_VERTICES[0]?.x).toBeCloseTo(0, 6);
    expect(geometryMath.STAR_VERTICES[0]?.y).toBeCloseTo(-1, 6);
    const radii = geometryMath.STAR_VERTICES.map((pt) =>
      Number(Math.hypot(pt.x, pt.y).toFixed(2))
    );
    expect(radii).toEqual([1, 0.45, 1, 0.45, 1, 0.45, 1, 0.45, 1, 0.45]);
  });
});
