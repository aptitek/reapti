import { M3eIcon } from '@m3e/react/icon';
import { M3eCircularProgressIndicator } from '@m3e/react/progress-indicator';
import type { ReactElement } from 'react';
import { Box } from 'styled-system/jsx';
import { resolveGaugeString } from '../../i18n/gauge-strings';
import { type ArcGaugeProps, gaugeMath } from '../../theme/gauge-math';

const DEFAULTS = {
  min: 0,
  max: 100,
  startAngle: -225,
  sweepAngle: 270,
  strokeWidth: 8,
  wavy: true,
  waveFrequency: 8,
  showEndDot: true,
  tone: 'primary',
  size: 'md',
  animated: true,
  testId: 'arc-gauge',
} as const;

const renderArcIcon = (icon: string | undefined, testId: string) =>
  icon ? (
    <M3eIcon
      name={icon}
      className="arc_gauge_icon"
      data-testid={`${testId}-icon`}
    />
  ) : null;

const renderArcSubtitle = (subtitle: string | undefined, testId: string) =>
  subtitle ? (
    <Box className="arc_gauge_subtitle" data-testid={`${testId}-subtitle`}>
      {subtitle}
    </Box>
  ) : null;

function renderArcCenter(
  props: ArcGaugeProps,
  displayText: string,
  testId: string
): ReactElement {
  return (
    <Box className="arc_gauge_center" aria-hidden="true">
      {renderArcIcon(props.icon, testId)}
      <Box className="arc_gauge_value" data-testid={`${testId}-value`}>
        {displayText}
      </Box>
      {renderArcSubtitle(props.subtitle, testId)}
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
  return { cfg, meter };
}

const renderArcProgress = (
  wavy: boolean,
  ratio: number,
  testId: string
): ReactElement => (
  <M3eCircularProgressIndicator
    className="arc_gauge_progress"
    variant={wavy ? 'wavy' : 'flat'}
    value={Math.round(ratio * 100)}
    max={100}
    aria-hidden="true"
    data-testid={`${testId}-progress`}
  />
);

export function ArcGauge(props: ArcGaugeProps): ReactElement {
  const { cfg, meter } = buildArcCtx(props);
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
      {renderArcProgress(cfg.wavy, meter.ratio, cfg.testId)}
      {renderArcCenter(props, meter.displayText, cfg.testId)}
    </Box>
  );
}
