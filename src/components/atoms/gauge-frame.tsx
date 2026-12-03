import type { ReactElement, ReactNode } from 'react';
import { Box } from 'styled-system/jsx';
import { gaugeMath, type WaveGaugeProps } from '../../theme/gauge-math';

export interface GaugeFrameProps {
  readonly rootClass: string;
  readonly ariaLabel: string;
  readonly min: number;
  readonly max: number;
  readonly value: number;
  readonly valueText: string;
  readonly tone: NonNullable<WaveGaugeProps['tone']>;
  readonly size: NonNullable<WaveGaugeProps['size']>;
  readonly animated: boolean;
  readonly ratio?: number;
  readonly testId: string;
  readonly children: ReactNode;
}

export function GaugeFrame(props: GaugeFrameProps): ReactElement {
  const { ratio } = props;
  const syncRef =
    ratio !== undefined
      ? (el: HTMLElement | null) => gaugeMath.syncFillRatio(el, ratio)
      : undefined;
  return (
    <Box
      ref={syncRef}
      className={props.rootClass}
      role="meter"
      aria-label={props.ariaLabel}
      aria-valuemin={props.min}
      aria-valuemax={props.max}
      aria-valuenow={props.value}
      aria-valuetext={props.valueText}
      data-tone={props.tone}
      data-size={props.size}
      data-animated={String(props.animated)}
      data-testid={props.testId}
    >
      {props.children}
    </Box>
  );
}
