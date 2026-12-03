import { M3eSkeleton } from '@m3e/react/skeleton';
import { createElement, type ReactElement } from 'react';
import { Box } from 'styled-system/jsx';
import { resolveGaugeString } from '../../i18n/gauge-strings';
import {
  histogramMath,
  type ScrollingHistogramProps,
} from '../../theme/histogram-math';

type SeriesPath = ReturnType<typeof histogramMath.buildSeriesPaths>[number];
type SvgSpec = ReturnType<typeof histogramMath.buildGridSpecs>[number];

const DEFAULTS = {
  mode: 'area',
  historyLength: 24,
  showGrid: true,
  showLegend: true,
  showLiveDot: true,
  animated: true,
  testId: 'scrolling-histogram',
} as const;

const resolveCfg = (p: ScrollingHistogramProps) => ({ ...DEFAULTS, ...p });
type Cfg = ReturnType<typeof resolveCfg>;

const toSvgEl = (spec: SvgSpec): ReactElement =>
  createElement(spec.tag, { key: spec.key, ...spec.attrs });

function renderLegend(
  paths: readonly SeriesPath[],
  show: boolean,
  unit?: string
): ReactElement | null {
  if (!show || paths.length === 0) return null;
  return (
    <Box className="scrolling_histogram_legend" aria-hidden="true">
      {paths.map((item) => (
        <Box
          key={item.id}
          className="scrolling_histogram_legend_item"
          data-tone={item.tone}
        >
          <Box className="scrolling_histogram_swatch" data-tone={item.tone} />
          <Box className="scrolling_histogram_legend_label">{item.label}</Box>
          <Box className="scrolling_histogram_legend_val">
            {histogramMath.formatLatestValue(item.latestValue, unit)}
          </Box>
        </Box>
      ))}
    </Box>
  );
}

const renderEmptyState = (cfg: Cfg): ReactElement => (
  <Box
    className="scrolling_histogram_empty"
    data-testid={`${cfg.testId}-empty`}
  >
    <M3eSkeleton
      shape="rounded"
      animation={cfg.animated ? 'wave' : 'none'}
      className="scrolling_histogram_skeleton"
      aria-hidden="true"
      data-testid={`${cfg.testId}-skeleton`}
    />
    <Box className="scrolling_histogram_empty_label">
      {resolveGaugeString(cfg.locale, 'collectingData')}
    </Box>
  </Box>
);

function renderCanvas(cfg: Cfg, specs: readonly SvgSpec[]): ReactElement {
  if (specs.length === 0) return renderEmptyState(cfg);
  const grid = histogramMath.buildGridSpecs(cfg.showGrid).map(toSvgEl);
  return createElement(
    'svg',
    {
      className: 'scrolling_histogram_svg',
      viewBox: `0 0 ${histogramMath.VIEW_W} ${histogramMath.VIEW_H}`,
      preserveAspectRatio: 'none',
      'aria-hidden': 'true',
    },
    ...grid,
    ...specs.map(toSvgEl)
  );
}

const joinClass = (extra?: string): string =>
  extra ? `scrolling_histogram ${extra}` : 'scrolling_histogram';

function resolveCtx(props: ScrollingHistogramProps) {
  const cfg = resolveCfg(props);
  const ceil = histogramMath.resolveCeiling(cfg.series, cfg.maxValue);
  const paths = histogramMath.buildSeriesPaths(
    cfg.series,
    cfg.historyLength,
    ceil
  );
  const specs =
    cfg.mode === 'bars'
      ? histogramMath.buildBarSpecs(
          histogramMath.buildBarRects(cfg.series, cfg.historyLength, ceil)
        )
      : histogramMath.buildAreaSpecs(paths, cfg.showLiveDot);
  return {
    cfg,
    paths,
    specs,
    rootClass: joinClass(cfg.className),
    ariaLabel:
      cfg.ariaLabel ?? resolveGaugeString(cfg.locale, 'histogramLabel'),
  };
}

export function ScrollingHistogram(
  props: ScrollingHistogramProps
): ReactElement {
  const { cfg, paths, specs, rootClass, ariaLabel } = resolveCtx(props);
  return (
    <Box
      className={rootClass}
      role="img"
      aria-label={ariaLabel}
      data-mode={cfg.mode}
      data-animated={String(cfg.animated)}
      data-empty={String(specs.length === 0)}
      data-testid={cfg.testId}
    >
      <Box className="scrolling_histogram_canvas">
        {renderCanvas(cfg, specs)}
      </Box>
      {renderLegend(paths, cfg.showLegend, cfg.unit)}
    </Box>
  );
}
