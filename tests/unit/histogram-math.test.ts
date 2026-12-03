import { describe, expect, it } from 'vitest';
import { histogramMath } from '../../src/theme/histogram-math.ts';

describe('histogramMath', () => {
  it('sanitizes negative and non-finite sample values to zero', () => {
    expect(histogramMath.sanitizeSample(42)).toBe(42);
    expect(histogramMath.sanitizeSample(0)).toBe(0);
    expect(histogramMath.sanitizeSample(-0)).toBe(0);
    expect(histogramMath.sanitizeSample(-12)).toBe(0);
    expect(histogramMath.sanitizeSample(Number.NaN)).toBe(0);
    expect(histogramMath.sanitizeSample(Number.POSITIVE_INFINITY)).toBe(0);
  });

  it('resolves ceiling from explicit max or auto-scaled peak with headroom', () => {
    const series = [
      { id: 'down', label: 'Download', values: [10, 50, 100] },
      { id: 'up', label: 'Upload', values: [5, 20, 40] },
    ];
    expect(histogramMath.resolveCeiling(series, 250)).toBe(250);
    expect(histogramMath.resolveCeiling(series, 0)).toBeCloseTo(112, 2);
    expect(histogramMath.resolveCeiling(series, -10)).toBeCloseTo(112, 2);
    expect(histogramMath.resolveCeiling(series, Number.NaN)).toBeCloseTo(
      112,
      2
    );
    expect(
      histogramMath.resolveCeiling(series, Number.POSITIVE_INFINITY)
    ).toBeCloseTo(112, 2);
    expect(histogramMath.resolveCeiling(series)).toBeCloseTo(112, 2);
    expect(
      histogramMath.resolveCeiling([{ id: 'z', label: 'Zero', values: [0, 0] }])
    ).toBe(1);
  });

  it('builds SVG line and area paths, slices to historyLength, and skips short series', () => {
    const paths = histogramMath.buildSeriesPaths(
      [
        { id: 'short', label: 'Short', values: [10] },
        { id: 'up', label: 'Upload', values: [999, 0, 50, 100] },
        { id: 'down', label: 'Download', values: [25, 75], tone: 'primary' },
      ],
      3,
      100
    );
    expect(paths).toHaveLength(2);
    expect(paths[0].id).toBe('up');
    expect(paths[0].tone).toBe('secondary');
    expect(paths[0].latestValue).toBe(100);
    expect(paths[0].linePath).toBe('M 0 82 L 117 44 L 234 6');
    expect(paths[0].areaPath).toBe('M 0 82 L 117 44 L 234 6 L 234 88 L 0 88 Z');
    expect(paths[0].lastPoint).toStrictEqual({ x: 234, y: 6 });

    expect(paths[1].id).toBe('down');
    expect(paths[1].tone).toBe('primary');
    expect(paths[1].latestValue).toBe(75);
  });

  it('builds exact rounded bar rectangles and specs for bars mode', () => {
    expect(histogramMath.buildBarRects([], 10, 100)).toStrictEqual([]);
    expect(
      histogramMath.buildBarRects(
        [{ id: 'e', label: 'E', values: [] }],
        10,
        100
      )
    ).toStrictEqual([]);

    const bars = histogramMath.buildBarRects(
      [{ id: 'net', label: 'Net', values: [999, 0, 50, 100] }],
      3,
      100
    );
    expect(bars).toHaveLength(3);
    expect(bars[0]).toStrictEqual({
      id: 'net-0',
      x: 12.8,
      y: 80,
      width: 54.4,
      height: 2,
      tone: 'tertiary',
    });
    expect(bars[1]).toStrictEqual({
      id: 'net-1',
      x: 92.8,
      y: 44,
      width: 54.4,
      height: 38,
      tone: 'tertiary',
    });
    expect(bars[2]).toStrictEqual({
      id: 'net-2',
      x: 172.8,
      y: 6,
      width: 54.4,
      height: 76,
      tone: 'tertiary',
    });

    const narrowBars = histogramMath.buildBarRects(
      [{ id: 'n', label: 'N', values: [50, 100] }],
      60,
      100
    );
    const barSpecs = histogramMath.buildBarSpecs(narrowBars);
    expect(barSpecs[0].attrs.rx).toBe(1.36);

    const gridSpecs = histogramMath.buildGridSpecs(true);
    expect(gridSpecs.map((g) => g.key)).toStrictEqual(['g-22', 'g-44', 'g-66']);
    expect(histogramMath.buildGridSpecs(false)).toStrictEqual([]);

    const areaPaths = histogramMath.buildSeriesPaths(
      [{ id: 's', label: 'S', values: [0, 100] }],
      2,
      100
    );
    const areaSpecs = histogramMath.buildAreaSpecs(areaPaths, true);
    expect(areaSpecs.map((s) => s.key)).toStrictEqual(['s-a', 's-l', 's-d']);
    const areaSpecsNoDot = histogramMath.buildAreaSpecs(areaPaths, false);
    expect(areaSpecsNoDot.map((s) => s.key)).toStrictEqual(['s-a', 's-l']);
    expect(areaSpecs[1].attrs).toStrictEqual({
      d: 'M 0 82 L 234 6',
      className: 'scrolling_histogram_line',
      'data-tone': 'tertiary',
      fill: 'none',
      strokeLinecap: 'round',
      strokeLinejoin: 'round',
    });
  });

  it('formats integer and decimal values with optional unit', () => {
    expect(histogramMath.formatLatestValue(42)).toBe('42');
    expect(histogramMath.formatLatestValue(42, 'MB/s')).toBe('42 MB/s');
    expect(histogramMath.formatLatestValue(12.34, 'Mbps')).toBe('12.3 Mbps');
  });
});
