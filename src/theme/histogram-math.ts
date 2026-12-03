type HistogramTone =
  'primary' | 'secondary' | 'tertiary' | 'error' | 'warning' | 'info';

export interface HistogramSeries {
  readonly id: string;
  readonly label: string;
  readonly values: readonly number[];
  readonly tone?: HistogramTone;
}

export interface ScrollingHistogramProps {
  readonly series: readonly HistogramSeries[];
  readonly mode?: 'area' | 'bars';
  readonly historyLength?: number;
  readonly maxValue?: number;
  readonly showGrid?: boolean;
  readonly showLegend?: boolean;
  readonly showLiveDot?: boolean;
  readonly animated?: boolean;
  readonly unit?: string;
  readonly ariaLabel?: string;
  readonly locale?: string;
  readonly className?: string;
  readonly testId?: string;
}

interface HistogramPoint {
  readonly x: number;
  readonly y: number;
}

interface HistogramSeriesPath {
  readonly id: string;
  readonly label: string;
  readonly tone: HistogramTone;
  readonly linePath: string;
  readonly areaPath: string;
  readonly lastPoint: HistogramPoint;
  readonly latestValue: number;
}

interface HistogramBarRect {
  readonly id: string;
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  readonly tone: HistogramTone;
}

const DEFAULT_TONES: readonly HistogramTone[] = [
  'tertiary',
  'secondary',
  'primary',
];
const VIEW_W = 240;
const VIEW_H = 88;
const PAD_X = 6;
const PAD_Y = 6;
const round2 = (n: number): number => Math.round(n * 100) / 100;

function sanitizeSample(v: number): number {
  return Number.isFinite(v) && v > 0 ? v : 0;
}

function resolveTone(series: HistogramSeries, index: number): HistogramTone {
  return series.tone ?? DEFAULT_TONES[index % DEFAULT_TONES.length];
}

function resolveExplicitCeiling(explicitMax?: number): number {
  return typeof explicitMax === 'number' && Number.isFinite(explicitMax)
    ? Math.max(0, explicitMax)
    : 0;
}

function resolveCeiling(
  series: readonly HistogramSeries[],
  explicitMax?: number
): number {
  const explicit = resolveExplicitCeiling(explicitMax);
  if (explicit > 0) return explicit;
  const peak = series.reduce((best, item) => {
    const localMax = item.values.reduce(
      (acc, v) => Math.max(acc, sanitizeSample(v)),
      0
    );
    return Math.max(best, localMax);
  }, 0);
  return peak > 0 ? peak * 1.12 : 1;
}

function mapSeriesPoints(
  values: readonly number[],
  historyLength: number,
  ceiling: number
): readonly HistogramPoint[] {
  const slots = Math.max(2, historyLength);
  const sliced = values.slice(-slots);
  const usableW = VIEW_W - PAD_X;
  const stepX = usableW / (slots - 1);
  const startX = usableW - (sliced.length - 1) * stepX;
  const usableH = VIEW_H - PAD_Y * 2;
  return sliced.map((raw, i) => {
    const ratio = Math.min(1, sanitizeSample(raw) / ceiling);
    return {
      x: round2(startX + i * stepX),
      y: round2(VIEW_H - PAD_Y - ratio * usableH),
    };
  });
}

function buildPathsFromPoints(pts: readonly HistogramPoint[]): {
  readonly linePath: string;
  readonly areaPath: string;
} {
  const linePath = pts
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x} ${pt.y}`)
    .join(' ');
  const first = pts[0];
  const last = pts[pts.length - 1];
  const areaPath = `${linePath} L ${last.x} ${VIEW_H} L ${first.x} ${VIEW_H} Z`;
  return { linePath, areaPath };
}

function buildSeriesPaths(
  series: readonly HistogramSeries[],
  historyLength: number,
  ceiling: number
): readonly HistogramSeriesPath[] {
  return series.flatMap((item, idx) => {
    if (item.values.length < 2) return [];
    const pts = mapSeriesPoints(item.values, historyLength, ceiling);
    const { linePath, areaPath } = buildPathsFromPoints(pts);
    return [
      {
        id: item.id,
        label: item.label,
        tone: resolveTone(item, idx),
        linePath,
        areaPath,
        lastPoint: pts[pts.length - 1],
        latestValue: sanitizeSample(item.values[item.values.length - 1]),
      },
    ];
  });
}

function buildBarRects(
  series: readonly HistogramSeries[],
  historyLength: number,
  ceiling: number
): readonly HistogramBarRect[] {
  const primary = series[0];
  if (!primary || primary.values.length === 0) return [];
  const slots = Math.max(2, historyLength);
  const sliced = primary.values.slice(-slots);
  const slotW = VIEW_W / slots;
  const barW = round2(Math.max(2, slotW * 0.68));
  const offset = slots - sliced.length;
  const usableH = VIEW_H - PAD_Y * 2;
  const tone = resolveTone(primary, 0);
  return sliced.map((raw, i) => {
    const ratio = Math.min(1, sanitizeSample(raw) / ceiling);
    const height = round2(Math.max(2, ratio * usableH));
    return {
      id: `${primary.id}-${i}`,
      x: round2((offset + i) * slotW + (slotW - barW) / 2),
      y: round2(VIEW_H - PAD_Y - height),
      width: barW,
      height,
      tone,
    };
  });
}

function formatLatestValue(value: number, unit?: string): string {
  const num = Number.isInteger(value) ? String(value) : value.toFixed(1);
  return unit ? `${num} ${unit}` : num;
}

interface SvgSpec {
  readonly tag: 'line' | 'path' | 'circle' | 'rect';
  readonly key: string;
  readonly attrs: Readonly<Record<string, string | number>>;
}

const GRID_Y = [22, 44, 66] as const;

function buildGridSpecs(showGrid: boolean): readonly SvgSpec[] {
  if (!showGrid) return [];
  return GRID_Y.map((y) => ({
    tag: 'line',
    key: `g-${y}`,
    attrs: {
      x1: 0,
      y1: y,
      x2: VIEW_W,
      y2: y,
      className: 'scrolling_histogram_grid',
    },
  }));
}

function buildDotSpec(s: HistogramSeriesPath): SvgSpec {
  return {
    tag: 'circle',
    key: `${s.id}-d`,
    attrs: {
      cx: s.lastPoint.x,
      cy: s.lastPoint.y,
      r: 3,
      className: 'scrolling_histogram_live_dot',
      'data-tone': s.tone,
    },
  };
}

function buildSingleSeriesSpecs(
  s: HistogramSeriesPath,
  showLiveDot: boolean
): readonly SvgSpec[] {
  const area: SvgSpec = {
    tag: 'path',
    key: `${s.id}-a`,
    attrs: {
      d: s.areaPath,
      className: 'scrolling_histogram_area',
      'data-tone': s.tone,
    },
  };
  const line: SvgSpec = {
    tag: 'path',
    key: `${s.id}-l`,
    attrs: {
      d: s.linePath,
      className: 'scrolling_histogram_line',
      'data-tone': s.tone,
      fill: 'none',
      strokeLinecap: 'round',
      strokeLinejoin: 'round',
    },
  };
  return showLiveDot ? [area, line, buildDotSpec(s)] : [area, line];
}

const buildAreaSpecs = (
  paths: readonly HistogramSeriesPath[],
  showLiveDot: boolean
): readonly SvgSpec[] =>
  paths.flatMap((s) => buildSingleSeriesSpecs(s, showLiveDot));

const buildBarSpecs = (bars: readonly HistogramBarRect[]): readonly SvgSpec[] =>
  bars.map((b) => ({
    tag: 'rect',
    key: b.id,
    attrs: {
      x: b.x,
      y: b.y,
      width: b.width,
      height: b.height,
      rx: Math.min(3, b.width / 2),
      className: 'scrolling_histogram_bar',
      'data-tone': b.tone,
    },
  }));

export const histogramMath = {
  VIEW_W,
  VIEW_H,
  sanitizeSample,
  resolveCeiling,
  buildSeriesPaths,
  buildBarRects,
  formatLatestValue,
  buildGridSpecs,
  buildAreaSpecs,
  buildBarSpecs,
};
