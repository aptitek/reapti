import {
  M3eCard,
  type CardOrientation,
  type CardVariant,
} from '@m3e/react/card';
import type { ReactElement, ReactNode } from 'react';
import { cx } from 'styled-system/css';
import { Box } from 'styled-system/jsx';
import { surfaceCard } from 'styled-system/recipes';

export type CardSize = 'sm' | 'md' | 'lg';

export interface CardProps {
  readonly variant?: CardVariant;
  readonly orientation?: CardOrientation;
  readonly size?: CardSize;
  readonly actionable?: boolean;
  readonly disabled?: boolean;
  readonly href?: string;
  readonly target?: string;
  readonly header?: ReactNode;
  readonly children?: ReactNode;
  readonly actions?: ReactNode;
  readonly footer?: ReactNode;
  readonly role?: string;
  readonly ariaLabel?: string;
  readonly className?: string;
  readonly dataTestId?: string;
}

const renderNamedSlot = (
  node: ReactNode,
  slot: 'header' | 'content' | 'actions' | 'footer',
  tid: string
): ReactElement | null =>
  node ? (
    <Box slot={slot} data-testid={`${tid}-${slot}`}>
      {node}
    </Box>
  ) : null;

const resolveVariant = (v?: CardVariant): CardVariant => v ?? 'filled';

const resolveCardDefaults = (props: CardProps) => ({
  variant: resolveVariant(props.variant),
  size: props.size ?? ('md' as const),
  tid: props.dataTestId ?? 'card',
});

export function Card(props: CardProps): ReactElement {
  const { variant, size, tid } = resolveCardDefaults(props);
  return (
    <M3eCard
      variant={variant}
      orientation={props.orientation}
      actionable={props.actionable}
      disabled={props.disabled}
      href={props.href}
      target={props.target}
      role={props.role}
      aria-label={props.ariaLabel}
      className={cx(surfaceCard({ size }), props.className)}
      data-variant={variant}
      data-size={size}
      data-testid={tid}
    >
      {renderNamedSlot(props.header, 'header', tid)}
      {renderNamedSlot(props.children, 'content', tid)}
      {renderNamedSlot(props.actions, 'actions', tid)}
      {renderNamedSlot(props.footer, 'footer', tid)}
    </M3eCard>
  );
}
