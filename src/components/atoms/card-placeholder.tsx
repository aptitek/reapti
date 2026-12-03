import type { ReactElement, ReactNode } from 'react';
import { cx } from 'styled-system/css';
import { Box } from 'styled-system/jsx';
import { cardPlaceholder } from 'styled-system/recipes';

export type CardPlaceholderStatus = 'idle' | 'active' | 'valid' | 'invalid';

export interface CardPlaceholderProps {
  readonly label?: ReactNode;
  readonly status?: CardPlaceholderStatus;
  readonly ariaLabel?: string;
  readonly className?: string;
  readonly dataTestId?: string;
}

const renderLabel = (label: ReactNode, cls: string): ReactElement | null =>
  label ? <Box className={cls}>{label}</Box> : null;

export function CardPlaceholder(props: CardPlaceholderProps): ReactElement {
  const status: CardPlaceholderStatus = props.status ?? 'idle';
  const styles = cardPlaceholder({ status });
  const tid = props.dataTestId ?? 'card-placeholder';
  return (
    <Box
      role="status"
      aria-label={props.ariaLabel}
      className={cx(styles.root, props.className)}
      data-status={status}
      data-testid={tid}
    >
      {renderLabel(props.label, styles.label)}
    </Box>
  );
}
