import { M3eButton } from '@m3e/react/button';
import { M3eFab, type FabVariant } from '@m3e/react/fab';
import { M3eIcon } from '@m3e/react/icon';
import '@m3e/react/shape';
import type { ShapeName } from '@m3e/react/shape';
import { createElement, type ReactElement, type ReactNode } from 'react';
import { Box } from 'styled-system/jsx';
import { resolveA11yString } from '../../i18n/strings';
import {
  type HoldButtonBase,
  type HoldButtonBorderWidth,
  type HoldButtonEvent,
  type HoldButtonHost,
  type HoldButtonMode,
  createHoldBindings,
  resolveHoldFabSize,
} from '../../theme/hold-button-shadow';

export type {
  HoldButtonBase,
  HoldButtonBorderWidth,
  HoldButtonEvent,
  HoldButtonHost,
  HoldButtonMode,
};

export type HoldButtonProps = {
  readonly id?: string;
  readonly mode?: HoldButtonMode;
  readonly variant?: 'elevated' | 'filled' | 'tonal' | 'outlined' | 'text';
  readonly fabVariant?: FabVariant;
  readonly lowered?: boolean;
  readonly extended?: boolean;
  readonly size?: 'extra-small' | 'small' | 'medium' | 'large' | 'extra-large';
  readonly shape?: ShapeName | 'rounded';
  readonly targetShape?: ShapeName | 'rounded';
  readonly holdingTime?: number;
  readonly retractDuration?: number;
  readonly borderWidth?: HoldButtonBorderWidth;
  readonly borderColor?: string;
  readonly disabled?: boolean;
  readonly icon?: ReactNode;
  readonly trailingIcon?: ReactNode;
  readonly children?: ReactNode;
  readonly ariaLabel?: string;
  readonly locale?: string;
  readonly dataTestId?: string;
  readonly onHoldComplete?: () => void;
  readonly onBriefPress?: () => void;
};

const resolveAria = (p: HoldButtonProps) =>
  p.ariaLabel || resolveA11yString(p.locale, 'holdButtonLabel');
const toIcon = (icon: ReactNode) =>
  typeof icon === 'string' ? <M3eIcon name={icon} /> : icon;
const renderSlot = (icon: ReactNode, slotName: string) =>
  icon ? (
    <Box slot={slotName} data-testid={`hold-button-${slotName}`}>
      {toIcon(icon)}
    </Box>
  ) : null;
const renderFabLabel = (p: HoldButtonProps) =>
  p.extended ? <Box slot="label">{p.children || resolveAria(p)}</Box> : null;
const renderFabIcon = (p: HoldButtonProps) => toIcon(p.icon ?? 'touch_app');

const buildCommonProps = (p: HoldButtonProps, mode: HoldButtonMode) => {
  const b = createHoldBindings(p);
  return {
    ref: b.bindHost,
    id: p.id,
    disabled: Boolean(p.disabled),
    className: 'hold_button',
    'aria-label': resolveAria(p),
    'data-mode': mode,
    'data-shape': p.shape ?? 'rounded',
    'data-holding': 'false',
    'data-disabled': String(Boolean(p.disabled)),
    'data-testid': p.dataTestId ?? 'me3-hold-button',
    onPointerDown: b.onPointerDown,
    onPointerUp: b.onPointerUp,
    onPointerLeave: b.onPointerLeave,
    onPointerCancel: b.onPointerCancel,
    onKeyDown: b.onKeyDown,
    onKeyUp: b.onKeyUp,
  };
};

const renderFab = (props: HoldButtonProps): ReactElement =>
  createElement(
    M3eFab,
    {
      ...buildCommonProps(props, 'fab'),
      variant: props.fabVariant ?? 'primary-container',
      size: resolveHoldFabSize(props.size),
      lowered: Boolean(props.lowered),
      extended: Boolean(props.extended),
    },
    renderFabIcon(props),
    renderFabLabel(props)
  );

export function HoldButton(props: HoldButtonProps): ReactElement {
  if (props.mode === 'fab') return renderFab(props);
  return createElement(
    M3eButton,
    {
      ...buildCommonProps(props, 'button'),
      variant: props.variant,
      size: props.size,
    },
    renderSlot(props.icon, 'icon'),
    props.children || resolveAria(props),
    renderSlot(props.trailingIcon, 'trailing-icon')
  );
}
