import { M3eIcon } from '@m3e/react/icon';
import { createElement, type ReactElement } from 'react';
import { Box } from 'styled-system/jsx';
import { resolveGaugeString } from '../../i18n/gauge-strings';
import { type ArcGaugeProps, gaugeMath } from '../../theme/gauge-math';

type ArcGeometry = ReturnType<typeof gaugeMath.resolveArcGeometry>;

const DEFAULTS = {
  min: 0,
  max: 100,
  startAngle: -225,
  sweepAngle: 270,
  strokeWidth: 8,
  wavy: false,
  waveFrequency: 8,
  showEndDot: true,
  tone: 'primary',
  size: 'md',
  animated: true,
  testId: 'arc-gauge',
} as const;

function buildArcPath(
  d: string,
  cls: string,
  strokeWidth: number
): ReactElement {
  return createElement('path', {
    d,
    className: cls,
    strokeWidth,
    fill: 'none',
    strokeLinecap: 'round',
  });
}

function buildEndDot(
  geom: ArcGeometry,
  strokeWidth: number,
  showEndDot: boolean
): ReactElement | null {
  if (!showEndDot || !geom.hasDot) return null;
  return createElement('circle', {
    cx: geom.dotX,
    cy: geom.dotY,
    r: Math.max(1.5, strokeWidth * 0.25),
    className: 'arc_gauge_dot',
  });
}

function buildArcSvg(
  geom: ArcGeometry,
  strokeWidth: number,
  showEndDot: boolean
): ReactElement {
  return createElement(
    'svg',
    {
      className: 'arc_gauge_svg',
      viewBox: '0 0 100 100',
      'aria-hidden': 'true',
    },
    geom.hasTrack
      ? buildArcPath(geom.trackPath, 'arc_gauge_track', strokeWidth)
      : null,
    buildArcPath(geom.activePath, 'arc_gauge_active', strokeWidth),
    buildEndDot(geom, strokeWidth, showEndDot)
  );
}

function renderArcCenter(
  props: ArcGaugeProps,
  displayText: string,
  testId: string
): ReactElement {
  return (
    <Box className="arc_gauge_center" aria-hidden="true">
      {props.icon ? (
        <M3eIcon
          name={props.icon}
          className="arc_gauge_icon"
          data-testid={`${testId}-icon`}
        />
      ) : null}
      <Box className="arc_gauge_value" data-testid={`${testId}-value`}>
        {displayText}
      </Box>
      {props.subtitle ? (
        <Box className="arc_gauge_subtitle" data-testid={`${testId}-subtitle`}>
          {props.subtitle}
        </Box>
      ) : null}
    </Box>
  );
}

function buildArcCtx(props: ArcGaugeProps) {
  const cfg = { ...DEFAULTS, ...props };
  const meter = gaugeMath.resolveMeter(
    props,
    resolveGaugeString(cfg.locale, 'arcGaugeLabel'),
    'arc_gauge'
  );
  return {
    cfg,
    meter,
    geom: gaugeMath.resolveArcGeometry({
      ratio: meter.ratio,
      startAngle: cfg.startAngle,
      sweepAngle: cfg.sweepAngle,
      strokeWidth: cfg.strokeWidth,
      wavy: cfg.wavy,
      waveFrequency: cfg.waveFrequency,
    }),
  };
}

export function ArcGauge(props: ArcGaugeProps): ReactElement {
  const { cfg, meter, geom } = buildArcCtx(props);
  return (
    <Box
      className={meter.rootClass}
      data-testid={cfg.testId}
      data-tone={cfg.tone}
      data-size={cfg.size}
      data-wavy={String(cfg.wavy)}
      data-animated={String(cfg.animated)}
      role="meter"
      aria-label={meter.ariaLabel}
      aria-valuemin={meter.min}
      aria-valuemax={meter.max}
      aria-valuenow={meter.now}
      aria-valuetext={meter.displayText}
    >
      {buildArcSvg(geom, cfg.strokeWidth, cfg.showEndDot)}
      {renderArcCenter(props, meter.displayText, cfg.testId)}
    </Box>
  );
}
