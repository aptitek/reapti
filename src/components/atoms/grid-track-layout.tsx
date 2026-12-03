import type { ReactElement, ReactNode } from 'react';
import { cx } from 'styled-system/css';
import { Box } from 'styled-system/jsx';
import { gridTrackLayout } from 'styled-system/recipes';

export type GridTrackFlow = 'auto' | 'horizontal';

export interface GridTrackLayoutProps {
  readonly flow?: GridTrackFlow;
  readonly header?: ReactNode;
  readonly empty?: ReactNode;
  readonly footer?: ReactNode;
  readonly children?: ReactNode;
  readonly role?: string;
  readonly ariaLabel?: string;
  readonly className?: string;
  readonly dataTestId?: string;
}

const isEmptyView = (props: GridTrackLayoutProps): boolean =>
  !props.children && Boolean(props.empty);

const renderBody = (
  props: GridTrackLayoutProps,
  styles: ReturnType<typeof gridTrackLayout>,
  tid: string
): ReactElement => {
  if (isEmptyView(props)) {
    return (
      <Box className={styles.empty} data-testid={`${tid}-empty`}>
        {props.empty}
      </Box>
    );
  }
  return (
    <Box
      role={props.role ?? 'list'}
      aria-label={props.ariaLabel}
      className={styles.tracks}
      data-testid={`${tid}-tracks`}
    >
      {props.children}
    </Box>
  );
};

const resolveFlow = (flow?: GridTrackFlow): GridTrackFlow =>
  flow === 'horizontal' ? 'horizontal' : 'auto';

export function GridTrackLayout(props: GridTrackLayoutProps): ReactElement {
  const flow = resolveFlow(props.flow);
  const styles = gridTrackLayout({ flow });
  const tid = props.dataTestId ?? 'grid-track-layout';
  return (
    <Box
      className={cx(styles.root, props.className)}
      data-flow={flow}
      data-testid={tid}
    >
      {props.header}
      <Box className={styles.viewport}>{renderBody(props, styles, tid)}</Box>
      {props.footer}
    </Box>
  );
}
