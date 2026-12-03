import { type BadgePosition, type BadgeSize, M3eBadge } from '@m3e/react/badge';
import { M3eShape } from '@m3e/react/shape';
import {
  createElement,
  type KeyboardEvent,
  type ReactElement,
  type ReactNode,
} from 'react';
import { cx } from 'styled-system/css';
import { Box } from 'styled-system/jsx';
import type {
  AvatarShape,
  AvatarSize,
  AvatarTone,
} from '../../theme/avatar-state';

export type BadgeTone = AvatarTone | 'inverse';
export type BadgeSizeOption = BadgeSize | AvatarSize;

export interface BadgeProps {
  readonly children?: ReactNode;
  readonly shape?: AvatarShape;
  readonly size?: BadgeSizeOption;
  readonly badgeSize?: BadgeSize;
  readonly tone?: BadgeTone;
  readonly ring?: boolean;
  readonly active?: boolean;
  readonly position?: BadgePosition;
  readonly htmlFor?: string;
  readonly expanded?: boolean;
  readonly controlsId?: string;
  readonly ariaLabel?: string;
  readonly className?: string;
  readonly testId?: string;
  readonly onSelect?: () => void;
  readonly onKeyDown?: (event: KeyboardEvent) => void;
}

const DEFAULT_BADGE = {
  size: 'medium',
  tone: 'error',
  testId: 'badge',
} as const;

const NATIVE_SIZE_MAP: Record<BadgeSizeOption, BadgeSize> = {
  small: 'small',
  medium: 'medium',
  large: 'large',
  xs: 'medium',
  sm: 'medium',
  md: 'large',
  lg: 'large',
  xl: 'large',
};

const resolveNativeSize = (
  size: BadgeSizeOption,
  explicit?: BadgeSize
): BadgeSize => explicit ?? NATIVE_SIZE_MAP[size];

function renderNativeBadge(
  props: BadgeProps,
  nativeSize: BadgeSize,
  testId: string
): ReactElement {
  return (
    <M3eBadge
      size={nativeSize}
      position={props.position}
      htmlFor={props.htmlFor}
      className="badge_native"
      data-testid={`${testId}-native`}
    >
      {props.children}
    </M3eBadge>
  );
}

function renderBadgeCore(
  props: BadgeProps,
  nativeSize: BadgeSize,
  testId: string
): ReactElement {
  const native = renderNativeBadge(props, nativeSize, testId);
  if (!props.shape) return native;
  return (
    <M3eShape
      name={props.shape}
      className="badge_shape"
      data-shape={props.shape}
      data-testid={`${testId}-shape`}
    >
      {native}
    </M3eShape>
  );
}

function renderBadgeTrigger(
  props: BadgeProps,
  testId: string,
  core: ReactElement
): ReactElement {
  return createElement(
    'button',
    {
      type: 'button',
      className: 'badge_btn',
      'aria-expanded': props.expanded,
      'aria-controls': props.controlsId,
      'aria-label': props.ariaLabel,
      'data-testid': `${testId}-trigger`,
      onClick: props.onSelect,
      onKeyDown: props.onKeyDown,
    },
    core
  );
}

export function Badge(props: BadgeProps): ReactElement {
  const cfg = { ...DEFAULT_BADGE, ...props };
  const core = renderBadgeCore(
    props,
    resolveNativeSize(cfg.size, props.badgeSize),
    cfg.testId
  );

  return (
    <Box
      className={cx('badge', props.className)}
      data-shape={props.shape ?? 'pill'}
      data-size={cfg.size}
      data-tone={cfg.tone}
      data-ring={String(Boolean(props.ring))}
      data-active={String(Boolean(props.active))}
      data-interactive={String(Boolean(props.onSelect))}
      data-testid={cfg.testId}
    >
      {props.onSelect ? renderBadgeTrigger(props, cfg.testId, core) : core}
    </Box>
  );
}
