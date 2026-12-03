import type { ReactElement, ReactNode } from 'react';
import { cx } from 'styled-system/css';
import { Box } from 'styled-system/jsx';
import { collectionHeader } from 'styled-system/recipes';

export interface CollectionHeaderProps {
  readonly title?: ReactNode;
  readonly count?: number;
  readonly actions?: ReactNode;
  readonly className?: string;
  readonly dataTestId?: string;
}

const renderCount = (
  count: number | undefined,
  cls: string,
  tid: string
): ReactElement | null =>
  count !== undefined ? (
    <Box className={cls} data-testid={`${tid}-count`}>
      {String(count)}
    </Box>
  ) : null;

const renderTitle = (
  title: ReactNode,
  cls: string,
  tid: string
): ReactElement | null =>
  title ? (
    <Box as="h3" className={cls} data-testid={`${tid}-title`}>
      {title}
    </Box>
  ) : null;

const renderActions = (
  actions: ReactNode,
  cls: string,
  tid: string
): ReactElement | null =>
  actions ? (
    <Box className={cls} data-testid={`${tid}-actions`}>
      {actions}
    </Box>
  ) : null;

export function CollectionHeader(props: CollectionHeaderProps): ReactElement {
  const styles = collectionHeader();
  const tid = props.dataTestId ?? 'collection-header';
  return (
    <Box className={cx(styles.root, props.className)} data-testid={tid}>
      <Box className={styles.titleGroup}>
        {renderTitle(props.title, styles.title, tid)}
        {renderCount(props.count, styles.count, tid)}
      </Box>
      {renderActions(props.actions, styles.actions, tid)}
    </Box>
  );
}
