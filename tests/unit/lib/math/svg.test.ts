import { describe, expect, it } from 'vitest';
import { svgMath } from '../../../../src/lib/math/svg.ts';

describe('svgMath', () => {
  it('builds SVG arc and sector paths for small, large, positive, and negative sweeps', () => {
    const origin = { cx: 50, cy: 50 };
    expect(
      svgMath.buildArcPath(origin, 10, { startDeg: 0, sweepDeg: 90 })
    ).toBe('M 60 50 A 10 10 0 0 1 50 60');
    expect(
      svgMath.buildArcPath(origin, 10, { startDeg: 0, sweepDeg: 270 })
    ).toBe('M 60 50 A 10 10 0 1 1 50 40');
    expect(
      svgMath.buildArcPath(origin, 10, { startDeg: 90, sweepDeg: -90 })
    ).toBe('M 50 60 A 10 10 0 0 0 60 50');
    expect(
      svgMath.buildArcPath(origin, 10, { startDeg: 0, sweepDeg: 180 })
    ).toBe('M 60 50 A 10 10 0 0 1 40 50');
    expect(svgMath.buildArcPath(origin, 10, { startDeg: 0, sweepDeg: 0 })).toBe(
      'M 60 50 A 10 10 0 0 1 60 50'
    );

    expect(
      svgMath.buildSectorPath(origin, 10, { startDeg: 0, sweepDeg: 90 })
    ).toBe('M 50 50 L 60 50 A 10 10 0 0 1 50 60 Z');
    expect(
      svgMath.buildSectorPath(origin, 10, { startDeg: 0, sweepDeg: 270 })
    ).toBe('M 50 50 L 60 50 A 10 10 0 1 1 50 40 Z');
    expect(
      svgMath.buildSectorPath(origin, 10, { startDeg: 90, sweepDeg: -90 })
    ).toBe('M 50 50 L 50 60 A 10 10 0 0 0 60 50 Z');
  });

  it('builds open and closed SVG polyline paths and handles empty arrays', () => {
    expect(svgMath.buildPolylinePath([])).toBe('');
    expect(svgMath.buildPolylinePath([], true)).toBe('');
    expect(
      svgMath.buildPolylinePath([
        { x: 0, y: 10 },
        { x: 20, y: 30 },
      ])
    ).toBe('M 0 10 L 20 30');
    expect(
      svgMath.buildPolylinePath(
        [
          { x: 0, y: 10 },
          { x: 20, y: 30 },
        ],
        true
      )
    ).toBe('M 0 10 L 20 30 Z');
  });
});
