import { M3eLinearProgressIndicator } from '@m3e/react/progress-indicator';
import type { ReactElement } from 'react';
import { Box } from 'styled-system/jsx';
import { resolveGaugeString } from '../../i18n/gauge-strings';
import { gaugeMath, type LinearGaugeProps } from '../../theme/gauge-math';

const DEFAULTS = {
  min: 0,
  max: 100,
  tone: 'primary',
  size: 'md',
  wavy: false,
  waveFrequency: 6,
  showEndDot: true,
  showValue: true,
  animated: true,
  testId: 'linear-gauge',
} as const;

const renderLabelNode = (label?: string): ReactElement | null =>
  label ? <Box className="linear_gauge_label">{label}</Box> : null;

const renderValueNode = (
  displayText: string,
  showValue: boolean
): ReactElement | null =>
  showValue ? <Box className="linear_gauge_value">{displayText}</Box> : null;

function renderHeader(
  label: string | undefined,
  displayText: string,
  showValue: boolean
): ReactElement | null {
  if (!label && !showValue) return null;
  return (
    <Box className="linear_gauge_header" aria-hidden="true">
      {renderLabelNode(label)}
      {renderValueNode(displayText, showValue)}
    </Box>
  );
}

function renderProgressBar(
  ratio: number,
  wavy: boolean,
  testId: string
): ReactElement {
  return (
    <Box className="linear_gauge_track_row" aria-hidden="true">
      <M3eLinearProgressIndicator
        className="linear_gauge_progress"
        variant={wavy ? 'wavy' : 'flat'}
        mode="determinate"
        value={Math.round(ratio * 100)}
        max={100}
        aria-hidden="true"
        data-testid={`${testId}-progress`}
      />
    </Box>
  );
}

function buildLinearCtx(props: LinearGaugeProps) {
  const cfg = { ...DEFAULTS, ...props };
  const meter = gaugeMath.resolveMeter(
    props,
    resolveGaugeString(cfg.locale, 'linearGaugeLabel'),
    'linear_gauge'
  );
  return { cfg, meter, hasDot: cfg.showEndDot && meter.ratio < 0.98 };
}

export function LinearGauge(props: LinearGaugeProps): ReactElement {
  const { cfg, meter, hasDot } = buildLinearCtx(props);
  return (
    <Box
      ref={(el: HTMLElement | null) => gaugeMath.syncFillRatio(el, meter.ratio)}
      data-dot={String(hasDot)}
      data-wavy={String(cfg.wavy)}
      data-tone={cfg.tone}
      data-size={cfg.size}
      data-animated={String(cfg.animated)}
      data-testid={cfg.testId}
      className={meter.rootClass}
      role="meter"
      aria-valuetext={meter.displayText}
      aria-valuenow={meter.now}
      aria-valuemax={meter.max}
      aria-valuemin={meter.min}
      aria-label={meter.ariaLabel}
    >
      {renderHeader(cfg.label, meter.displayText, cfg.showValue)}
      {renderProgressBar(meter.ratio, cfg.wavy, cfg.testId)}
    </Box>
  );
}
