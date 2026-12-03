import { describe, expect, it } from 'vitest';
import { gaugeMath } from '../../src/theme/gauge-math.ts';

describe('gaugeMath', () => {
  it('clamps values cleanly and handles invalid ranges or non-finite inputs', () => {
    expect(gaugeMath.clampRatio(50, 0, 100)).toBe(0.5);
    expect(gaugeMath.clampRatio(-20, 0, 100)).toBe(0);
    expect(gaugeMath.clampRatio(150, 0, 100)).toBe(1);
    expect(gaugeMath.clampRatio(25, 20, 40)).toBe(0.25);
    expect(gaugeMath.clampRatio(Number.NaN, 0, 100)).toBe(0);
    expect(gaugeMath.clampRatio(Number.POSITIVE_INFINITY, 0, 100)).toBe(0);
    expect(gaugeMath.clampRatio(50, 100, 100)).toBe(0);
    expect(gaugeMath.clampRatio(150, 100, 100)).toBe(0);
    expect(gaugeMath.clampRatio(50, 100, 50)).toBe(0);
  });

  it('formats percentages with integer and decimal precision', () => {
    expect(gaugeMath.formatPercent(0.642)).toBe('64%');
    expect(gaugeMath.formatPercent(0.642, 0)).toBe('64%');
    expect(gaugeMath.formatPercent(0.642, -1)).toBe('64%');
    expect(gaugeMath.formatPercent(0.642, 1)).toBe('64.2%');
    expect(gaugeMath.formatPercent(-0.5)).toBe('0%');
    expect(gaugeMath.formatPercent(1.5, 1)).toBe('100.0%');
  });

  it('morphs MD3 shapes based on load thresholds only when morphOnLoad is enabled', () => {
    expect(gaugeMath.resolveMorphShape(0.95, 'pentagon')).toBe('pentagon');
    expect(gaugeMath.resolveMorphShape(0.95, 'pentagon', false)).toBe(
      'pentagon'
    );
    expect(gaugeMath.resolveMorphShape(0.2, 'pentagon', true)).toBe(
      '4-sided-cookie'
    );
    expect(gaugeMath.resolveMorphShape(0.39, 'pentagon', true)).toBe(
      '4-sided-cookie'
    );
    expect(gaugeMath.resolveMorphShape(0.4, 'pentagon', true)).toBe('sunny');
    expect(gaugeMath.resolveMorphShape(0.79, 'pentagon', true)).toBe('sunny');
    expect(gaugeMath.resolveMorphShape(0.8, 'pentagon', true)).toBe(
      'soft-burst'
    );
  });

  it('builds closed quadratic SVG wave paths tiled to 200 units wide', () => {
    const defaultWave = gaugeMath.buildWavePath();
    expect(defaultWave).toBe(
      'M 0,6 Q 12.5,0 25,6 Q 37.5,12 50,6 Q 62.5,0 75,6 Q 87.5,12 100,6 Q 112.5,0 125,6 Q 137.5,12 150,6 Q 162.5,0 175,6 Q 187.5,12 200,6 L 200,120 L 0,120 Z'
    );

    const singleWave = gaugeMath.buildWavePath(0, 0);
    expect(singleWave).toBe(
      'M 0,1 Q 25,0 50,1 Q 75,2 100,1 Q 125,0 150,1 Q 175,2 200,1 L 200,120 L 0,120 Z'
    );
  });

  it('resolves exact smooth and wavy arc geometry for open, 180-deg, and full-circle arcs', () => {
    const open = gaugeMath.resolveArcGeometry({
      ratio: 0.5,
      startAngle: -225,
      sweepAngle: 270,
      strokeWidth: 8,
      wavy: false,
      waveFrequency: 8,
    });
    expect(open.activePath).toBe('M 23.13 76.87 A 38 38 0 0 1 50 12');
    expect(open.hasTrack).toBe(true);
    expect(open.hasDot).toBe(true);
    expect(open.trackPath).toBe('M 61.8 13.88 A 38 38 0 0 1 76.87 76.87');
    expect(open.dotX).toBe(76.87);
    expect(open.dotY).toBe(76.87);

    const halfCircle = gaugeMath.resolveArcGeometry({
      ratio: 1,
      startAngle: -180,
      sweepAngle: 180,
      strokeWidth: 8,
      wavy: false,
      waveFrequency: 4,
    });
    expect(halfCircle.activePath).toBe('M 12 50 A 38 38 0 0 1 88 50');

    const fullWavy = gaugeMath.resolveArcGeometry({
      ratio: 0.75,
      startAngle: -90,
      sweepAngle: 360,
      strokeWidth: 8,
      wavy: true,
      waveFrequency: 8,
    });
    expect(fullWavy.activePath.startsWith('M 50 12 L ')).toBe(true);
    const pts = fullWavy.activePath.split(' L ');
    expect(pts).toHaveLength(55);
    expect(pts[1]).toBe('53.43 10.81');
    expect(fullWavy.hasTrack).toBe(true);
    expect(fullWavy.trackPath).toBe('M 13.88 38.2 A 38 38 0 0 1 38.2 13.88');
    expect(fullWavy.dotX).toBe(38.2);
    expect(fullWavy.dotY).toBe(13.88);

    const exactOneDegTrack = gaugeMath.resolveArcGeometry({
      ratio: 0.875,
      startAngle: 0,
      sweepAngle: 200,
      strokeWidth: 20,
      wavy: false,
      waveFrequency: 4,
    });
    expect(exactOneDegTrack.hasTrack).toBe(false);
    expect(exactOneDegTrack.trackPath).toBe('');

    const saturated = gaugeMath.resolveArcGeometry({
      ratio: 1,
      startAngle: -90,
      sweepAngle: 360,
      strokeWidth: 8,
      wavy: false,
      waveFrequency: 8,
    });
    expect(saturated.hasTrack).toBe(false);
    expect(saturated.hasDot).toBe(false);
    expect(saturated.trackPath).toBe('');
    expect(saturated.activePath).toContain(' 1 1 ');
  });

  it('builds wavy linear SVG paths with exact coordinates and safe minimum width', () => {
    const path = gaugeMath.buildWavyLinePath(120, 3, 6);
    expect(path.startsWith('M 0 8 L 3 10.43 L 6 10.85 L ')).toBe(true);
    expect(path.endsWith(' L 120 8')).toBe(true);
    expect(path.split(' L ')).toHaveLength(41);

    const tiny = gaugeMath.buildWavyLinePath(1, 2.6, 0);
    expect(tiny.startsWith('M 0 8 L 0.25 8.99 L ')).toBe(true);
    expect(tiny.endsWith(' L 4 8')).toBe(true);
    expect(tiny.split(' L ')).toHaveLength(17);
  });

  it('syncs CSS fill custom properties safely on a host element and ignores null', () => {
    const props = new Map<string, string>();
    const host = {
      style: {
        setProperty(name: string, value: string) {
          props.set(name, value);
        },
      },
    };
    gaugeMath.syncFillRatio(null, 0.5);
    expect(props.size).toBe(0);

    gaugeMath.syncFillRatio(host, 0.6425);
    expect(props.get('--gauge-pct')).toBe('64.25%');
    expect(props.get('--gauge-rem')).toBe('35.75%');
  });
});
