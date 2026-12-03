import { M3eIcon } from '@m3e/react/icon';
import { M3eShape } from '@m3e/react/shape';
import { createElement, type ReactElement } from 'react';
import { Box } from 'styled-system/jsx';
import { resolveGaugeString } from '../../i18n/gauge-strings';
import { gaugeMath, type WaveGaugeProps } from '../../theme/gauge-math';

const DEFAULTS = {
  min: 0,
  max: 100,
  shape: 'pentagon',
  tone: 'primary',
  size: 'md',
  waves: 2,
  amplitude: 6,
  animated: true,
  testId: 'wave-gauge',
} as const;

const buildWaveSvg = (path: string, cls: string, tid: string): ReactElement =>
  createElement(
    'svg',
    {
      className: cls,
      viewBox: '0 0 200 120',
      preserveAspectRatio: 'none',
      'aria-hidden': 'true',
      'data-testid': tid,
    },
    createElement('path', { d: path, className: 'wave_gauge_path' })
  );

const renderFill = (ratio: number, path: string, tid: string): ReactElement => (
  <Box
    ref={(el: HTMLElement | null) => gaugeMath.syncFillRatio(el, ratio)}
    className="wave_gauge_fill"
    aria-hidden="true"
    data-testid={`${tid}-fill`}
  >
    {buildWaveSvg(
      path,
      'wave_gauge_svg wave_gauge_svg_back',
      `${tid}-wave-back`
    )}
    {buildWaveSvg(
      path,
      'wave_gauge_svg wave_gauge_svg_front',
      `${tid}-wave-front`
    )}
  </Box>
);

function renderBadge(
  badgeText: string | undefined,
  badgeAlert: boolean,
  tid: string
): ReactElement | null {
  if (!badgeText) return null;
  return (
    <Box
      className="wave_gauge_badge"
      data-alert={String(badgeAlert)}
      data-testid={`${tid}-badge`}
    >
      <M3eShape
        name={badgeAlert ? 'soft-burst' : 'circle'}
        className="wave_gauge_badge_shape"
      >
        <Box className="wave_gauge_badge_text">{badgeText}</Box>
      </M3eShape>
    </Box>
  );
}

const renderCenter = (
  props: WaveGaugeProps,
  displayText: string,
  tid: string
): ReactElement => (
  <Box className="wave_gauge_content" aria-hidden="true">
    {props.icon ? (
      <M3eIcon
        name={props.icon}
        className="wave_gauge_icon"
        data-testid={`${tid}-icon`}
      />
    ) : null}
    <Box className="wave_gauge_value" data-testid={`${tid}-value`}>
      {displayText}
    </Box>
    {props.label ? (
      <Box className="wave_gauge_label" data-testid={`${tid}-label`}>
        {props.label}
      </Box>
    ) : null}
  </Box>
);

function buildWaveCtx(props: WaveGaugeProps) {
  const cfg = { ...DEFAULTS, ...props };
  const meter = gaugeMath.resolveMeter(
    props,
    resolveGaugeString(cfg.locale, 'waveGaugeLabel'),
    'wave_gauge'
  );
  return {
    cfg,
    meter,
    activeShape: gaugeMath.resolveMorphShape(
      meter.ratio,
      cfg.shape,
      Boolean(cfg.morphOnLoad)
    ),
    wavePath: gaugeMath.buildWavePath(cfg.waves, cfg.amplitude),
  };
}

const renderShape = (
  props: WaveGaugeProps,
  ctx: ReturnType<typeof buildWaveCtx>
): ReactElement => (
  <M3eShape
    name={ctx.activeShape}
    className="wave_gauge_shape"
    data-testid={`${ctx.cfg.testId}-shape`}
  >
    {renderFill(ctx.meter.ratio, ctx.wavePath, ctx.cfg.testId)}
    {renderCenter(props, ctx.meter.displayText, ctx.cfg.testId)}
  </M3eShape>
);

export function WaveGauge(props: WaveGaugeProps): ReactElement {
  const ctx = buildWaveCtx(props);
  const { cfg, meter, activeShape } = ctx;
  return (
    <Box
      className={meter.rootClass}
      role="meter"
      aria-label={meter.ariaLabel}
      aria-valuemin={meter.min}
      aria-valuemax={meter.max}
      aria-valuenow={meter.now}
      aria-valuetext={meter.displayText}
      data-tone={cfg.tone}
      data-size={cfg.size}
      data-shape={activeShape}
      data-animated={String(cfg.animated)}
      data-testid={cfg.testId}
    >
      {renderShape(props, ctx)}
      {renderBadge(cfg.badgeText, Boolean(cfg.badgeAlert), cfg.testId)}
    </Box>
  );
}
