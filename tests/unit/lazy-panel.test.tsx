import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Box } from 'styled-system/jsx';
import { describe, expect, it, vi } from 'vitest';
import { LazyPanel } from '../../src/components/molecules/lazy-panel.tsx';
import { runtimeDom } from '../../src/lib/dom/runtime.ts';

describe('LazyPanel Molecule', () => {
  it('renders expressive skeleton while loading or lazy-pending, and children with sentinel when ready', () => {
    const loadingHtml = renderToStaticMarkup(
      <LazyPanel variant="schedule" loading skeletonTestId="sch-sk">
        <Box>{'Hidden'}</Box>
      </LazyPanel>
    );
    expect(loadingHtml).toContain('data-testid="sch-sk"');
    expect(loadingHtml).toContain('data-variant="schedule"');
    expect(loadingHtml).not.toContain('Hidden');

    const readyHtml = renderToStaticMarkup(
      <LazyPanel
        variant="schedule"
        hasMore
        onLoadMore={() => undefined}
        loadMoreTestId="sch-more"
      >
        <Box>{'Visible'}</Box>
      </LazyPanel>
    );
    expect(readyHtml).toContain('Visible');
    expect(readyHtml).toContain('data-testid="sch-more"');

    const plainHtml = renderToStaticMarkup(
      <LazyPanel variant="map">
        <Box>{'MapReady'}</Box>
      </LazyPanel>
    );
    expect(plainHtml).toContain('MapReady');
    expect(plainHtml).not.toContain('data-testid="item-grid-load-more"');

    const hasMoreOnlyHtml = renderToStaticMarkup(
      <LazyPanel variant="map" hasMore>
        <Box>{'HasMoreOnly'}</Box>
      </LazyPanel>
    );
    expect(hasMoreOnlyHtml).not.toContain('data-testid="item-grid-load-more"');

    const cbOnlyHtml = renderToStaticMarkup(
      <LazyPanel variant="map" onLoadMore={() => undefined}>
        <Box>{'CbOnly'}</Box>
      </LazyPanel>
    );
    expect(cbOnlyHtml).not.toContain('data-testid="item-grid-load-more"');
  });

  it('observes viewport intersection in lazy mode and triggers onLazyLoad', () => {
    const onLazyLoad = vi.fn();
    const setLoaded = vi.fn();
    const capture: { cb: (() => void) | null } = { cb: null };
    const obsSpy = vi
      .spyOn(runtimeDom, 'observeIntersection')
      .mockImplementation((_node, cb) => {
        capture.cb = cb;
        return () => undefined;
      });
    const stateSpy = vi
      .spyOn(React, 'useState')
      .mockImplementation(() => [false, setLoaded]);

    try {
      const tree = LazyPanel({
        variant: 'map',
        lazy: true,
        onLazyLoad,
        children: <Box>{'Map'}</Box>,
      });
      const gateRef = (
        tree.props as { readonly ref?: (el: HTMLElement | null) => void }
      ).ref;
      expect(typeof gateRef).toBe('function');
      gateRef?.(null);
      expect(obsSpy).toHaveBeenCalledWith(null, expect.any(Function), {
        rootSelector: '.ig_viewport',
        rootMargin: '160px',
      });
      capture.cb?.();
      expect(setLoaded).toHaveBeenCalledWith(true);
      expect(onLazyLoad).toHaveBeenCalledTimes(1);

      const noCbTree = LazyPanel({
        variant: 'map',
        lazy: true,
        children: <Box>{'Map'}</Box>,
      });
      const noCbRef = (
        noCbTree.props as { readonly ref?: (el: HTMLElement | null) => void }
      ).ref;
      noCbRef?.(null);
      expect(() => capture.cb?.()).not.toThrow();
    } finally {
      obsSpy.mockRestore();
      stateSpy.mockRestore();
    }
  });
});
