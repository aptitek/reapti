import type { ReactElement, ReactNode } from 'react';
import { cx } from 'styled-system/css';
import { Box } from 'styled-system/jsx';
import { fancyBorder } from 'styled-system/recipes';
import {
  syncFancyBorderHost,
  type FancyBorderDisplay,
  type FancyBorderHost,
  type FancyBorderProps,
  type FancyBorderRadius,
} from '../../theme/fancy-border-style';

export type {
  FancyBorderDisplay,
  FancyBorderHost,
  FancyBorderProps,
  FancyBorderRadius,
};

type FancyBorderElement = ReactElement<{
  readonly ref?: (el: FancyBorderHost | null) => void;
}>;

const resolveTestId = (props: FancyBorderProps): string =>
  props.dataTestId ?? 'fancy-border';

const renderOverlay = (props: FancyBorderProps): FancyBorderElement => {
  const radius: FancyBorderRadius = props.radius ?? 'large';
  const paused = Boolean(props.paused);
  const styles = fancyBorder({ radius, paused });
  return (
    <Box
      ref={(el) => syncFancyBorderHost(el, props)}
      id={props.id}
      className={cx(styles.ring, props.className)}
      data-fancy-border="overlay"
      data-radius={radius}
      data-paused={String(paused)}
      data-testid={resolveTestId(props)}
      aria-hidden="true"
    >
      <Box className={styles.glow} />
    </Box>
  );
};

const renderWrapper = (props: FancyBorderProps): FancyBorderElement => {
  const radius: FancyBorderRadius = props.radius ?? 'full';
  const display: FancyBorderDisplay = props.display ?? 'inline';
  const paused = Boolean(props.paused);
  const styles = fancyBorder({ display, radius, paused });
  const tid = resolveTestId(props);
  return (
    <Box
      ref={(el) => syncFancyBorderHost(el, props)}
      id={props.id}
      className={cx(styles.root, props.className)}
      data-fancy-border="wrapper"
      data-display={display}
      data-radius={radius}
      data-paused={String(paused)}
      data-testid={tid}
    >
      {props.children}
      <Box
        className={styles.ring}
        data-testid={`${tid}-ring`}
        aria-hidden="true"
      >
        <Box className={styles.glow} />
      </Box>
    </Box>
  );
};

const renderInactive = (children: ReactNode): FancyBorderElement | null =>
  children === undefined ? null : <>{children}</>;

export function FancyBorder(
  props: FancyBorderProps
): FancyBorderElement | null {
  if (props.active === false) return renderInactive(props.children);
  return props.children === undefined
    ? renderOverlay(props)
    : renderWrapper(props);
}
