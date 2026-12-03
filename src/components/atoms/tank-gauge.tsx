import { M3eIcon } from '@m3e/react/icon';
import { createElement, type ReactElement } from 'react';
import { Box } from 'styled-system/jsx';
import { resolveGaugeString } from '../../i18n/gauge-strings';
import { gaugeMath, type TankGaugeProps } from '../../theme/gauge-math';

const DEFAULTS = {
  min: 0,
  max: 100,
  tone: 'secondary',
  size: 'md',
  orientation: 'vertical',
  wavy: true,
  animated: true,
  active: false,
  testId: 'tank-gauge',
} as const;

function renderTankHeader(props: TankGaugeProps): ReactElement {
  return (
    <Box className="tank_gauge_header">
      {props.icon ? (
        <M3eIcon name={props.icon} className="tank_gauge_icon" />
      ) : null}
      {props.label ? (
        <Box className="tank_gauge_label">{props.label}</Box>
      ) : null}
    </Box>
  );
}

function renderActiveIcon(props: TankGaugeProps): ReactElement | null {
  if (!props.active || !props.activeIcon) return null;
  return <M3eIcon name={props.activeIcon} className="tank_gauge_active_icon" />;
}

function renderTankFooter(
  props: TankGaugeProps,
  displayText: string
): ReactElement {
  return (
    <Box className="tank_gauge_footer">
      {props.subtitle ? (
        <Box className="tank_gauge_subtitle">{props.subtitle}</Box>
      ) : null}
      <Box className="tank_gauge_metric">
        {renderActiveIcon(props)}
        <Box className="tank_gauge_value">{displayText}</Box>
      </Box>
    </Box>
  );
}

function renderTankLayer(
  props: TankGaugeProps,
  displayText: string,
  cls: string
): ReactElement {
  return (
    <Box className={cls} aria-hidden="true">
      {renderTankHeader(props)}
      {renderTankFooter(props, displayText)}
    </Box>
  );
}

function buildCrestSvg(wavy: boolean): ReactElement | null {
  if (!wavy) return null;
  return createElement(
    'svg',
    {
      className: 'tank_gauge_wave',
      viewBox: '0 0 200 120',
      preserveAspectRatio: 'none',
      'aria-hidden': 'true',
    },
    createElement('path', {
      d: gaugeMath.buildWavePath(2, 5),
      className: 'tank_gauge_wave_path',
    })
  );
}

function buildTankCtx(props: TankGaugeProps) {
  const cfg = { ...DEFAULTS, ...props };
  const meter = gaugeMath.resolveMeter(
    props,
    resolveGaugeString(cfg.locale, 'tankGaugeLabel'),
    'tank_gauge'
  );
  return {
    cfg,
    meter,
    showCrest: cfg.wavy && cfg.orientation === 'vertical',
  };
}

const renderTankBody = (
  props: TankGaugeProps,
  ctx: ReturnType<typeof buildTankCtx>
): ReactElement => (
  <>
    {renderTankLayer(
      props,
      ctx.meter.displayText,
      'tank_gauge_layer tank_gauge_base'
    )}
    <Box className="tank_gauge_fill" data-testid={`${ctx.cfg.testId}-fill`}>
      {buildCrestSvg(ctx.showCrest)}
      {renderTankLayer(
        props,
        ctx.meter.displayText,
        'tank_gauge_layer tank_gauge_inverted'
      )}
    </Box>
  </>
);

export function TankGauge(props: TankGaugeProps): ReactElement {
  const ctx = buildTankCtx(props);
  return (
    <Box
      ref={(el: HTMLElement | null) =>
        gaugeMath.syncFillRatio(el, ctx.meter.ratio)
      }
      data-orientation={ctx.cfg.orientation}
      data-active={String(ctx.cfg.active)}
      data-tone={ctx.cfg.tone}
      data-size={ctx.cfg.size}
      data-animated={String(ctx.cfg.animated)}
      data-testid={ctx.cfg.testId}
      className={ctx.meter.rootClass}
      role="meter"
      aria-label={ctx.meter.ariaLabel}
      aria-valuemin={ctx.meter.min}
      aria-valuemax={ctx.meter.max}
      aria-valuenow={ctx.meter.now}
      aria-valuetext={ctx.meter.displayText}
    >
      {renderTankBody(props, ctx)}
    </Box>
  );
}
