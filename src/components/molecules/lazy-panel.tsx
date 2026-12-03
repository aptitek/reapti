import React, { type ReactElement, type ReactNode } from 'react';
import { Box } from 'styled-system/jsx';
import { runtimeDom } from '../../lib/dom/runtime';
import { LazySentinel } from '../atoms/lazy-sentinel';
import {
  LoadingSkeleton,
  type LoadingSkeletonVariant,
} from '../atoms/loading-skeleton';

export type LazyPanelProps = {
  readonly variant: LoadingSkeletonVariant;
  readonly loading?: boolean;
  readonly lazy?: boolean;
  readonly hasMore?: boolean;
  readonly locale?: string;
  readonly skeletonTestId?: string;
  readonly loadMoreTestId?: string;
  readonly onLoadMore?: () => void;
  readonly onLazyLoad?: () => void;
  readonly children: ReactNode;
};

const renderMore = (p: LazyPanelProps) =>
  p.hasMore && p.onLoadMore ? (
    <LazySentinel
      onLoadMore={p.onLoadMore}
      locale={p.locale}
      dataTestId={p.loadMoreTestId}
    />
  ) : null;

const renderGate = (p: LazyPanelProps, onReady: () => void) => (
  <Box
    className="m3e_lazy_gate"
    ref={
      p.lazy
        ? (el) =>
            runtimeDom.observeIntersection(el, onReady, {
              rootSelector: '.ig_viewport',
              rootMargin: '160px',
            })
        : undefined
    }
  >
    <LoadingSkeleton variant={p.variant} dataTestId={p.skeletonTestId} />
  </Box>
);

export function LazyPanel(props: LazyPanelProps): ReactElement {
  const [loaded, setLoaded] = React.useState(!props.lazy);
  const onReady = () => {
    setLoaded(true);
    props.onLazyLoad?.();
  };
  if (props.loading || !loaded) return renderGate(props, onReady);
  return (
    <>
      {props.children}
      {renderMore(props)}
    </>
  );
}
