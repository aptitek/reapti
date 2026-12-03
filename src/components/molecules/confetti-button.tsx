import { M3eButton } from '@m3e/react/button';
import { M3eIcon } from '@m3e/react/icon';
import { createElement, type ReactElement, type ReactNode } from 'react';
import { Box } from 'styled-system/jsx';
import { resolveConfettiString } from '../../i18n/confetti-strings';
import type {
  ConfettiGlobalOptions,
  ConfettiOptions,
} from '../../theme/confetti-physics';
import {
  confettiRuntime,
  type ConfettiButtonClickEvent,
} from '../../theme/confetti-runtime';

export interface ConfettiButtonProps {
  readonly id?: string;
  readonly options?: ConfettiOptions;
  readonly globalOptions?: ConfettiGlobalOptions;
  readonly variant?: 'elevated' | 'filled' | 'tonal' | 'outlined' | 'text';
  readonly size?: 'extra-small' | 'small' | 'medium' | 'large' | 'extra-large';
  readonly disabled?: boolean;
  readonly icon?: ReactNode;
  readonly children?: ReactNode;
  readonly ariaLabel?: string;
  readonly locale?: string;
  readonly className?: string;
  readonly dataTestId?: string;
  readonly onClick?: (event: ConfettiButtonClickEvent) => void;
}

const resolveAria = (p: ConfettiButtonProps): string =>
  p.ariaLabel || resolveConfettiString(p.locale, 'confettiButtonLabel');

const resolveClass = (extra?: string): string =>
  extra ? `confetti_button ${extra}` : 'confetti_button';

const toIcon = (icon: ReactNode) =>
  typeof icon === 'string' ? <M3eIcon name={icon} /> : icon;

const renderIcon = (icon: ReactNode) =>
  icon ? (
    <Box slot="icon" data-testid="confetti-button-icon">
      {toIcon(icon)}
    </Box>
  ) : null;

const resolveOrigin = (
  options: ConfettiOptions | undefined,
  event: ConfettiButtonClickEvent
) => options?.origin ?? confettiRuntime.computeButtonOrigin(event);

const handlePress = (
  props: ConfettiButtonProps,
  event: ConfettiButtonClickEvent
): void => {
  if (props.disabled) return;
  const origin = resolveOrigin(props.options, event);
  confettiRuntime.fireOverlay(
    { ...props.options, origin },
    props.globalOptions
  );
  props.onClick?.(event);
};

const buildButtonProps = (props: ConfettiButtonProps) => ({
  id: props.id,
  variant: props.variant ?? 'filled',
  size: props.size,
  disabled: Boolean(props.disabled),
  className: resolveClass(props.className),
  'aria-label': resolveAria(props),
  'data-disabled': String(Boolean(props.disabled)),
  'data-testid': props.dataTestId ?? 'confetti-button',
  onClick: (event: ConfettiButtonClickEvent) => handlePress(props, event),
});

export function ConfettiButton(props: ConfettiButtonProps): ReactElement {
  return createElement(
    M3eButton,
    buildButtonProps(props),
    renderIcon(props.icon),
    props.children || resolveAria(props)
  );
}
