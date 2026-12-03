import { M3eIcon } from '@m3e/react/icon';
import type { ReactElement } from 'react';
import { cx } from 'styled-system/css';
import { Box } from 'styled-system/jsx';
import { fieldErrorAlert } from 'styled-system/recipes';

export interface FieldErrorAlertProps {
  readonly id?: string;
  readonly message: string;
  readonly className?: string;
  readonly dataTestId?: string;
}

export function FieldErrorAlert(props: FieldErrorAlertProps): ReactElement {
  const styles = fieldErrorAlert();
  return (
    <Box
      id={props.id}
      role="alert"
      aria-live="polite"
      className={cx(styles.root, props.className)}
      data-testid={props.dataTestId ?? 'field-error-alert'}
    >
      <M3eIcon name="error" aria-hidden="true" />
      <Box className={styles.text}>{props.message}</Box>
    </Box>
  );
}
