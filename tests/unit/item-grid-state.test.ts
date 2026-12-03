import { describe, expect, it, vi } from 'vitest';
import {
  itemGridState,
  type ItemGridEntry,
} from '../../src/theme/item-grid-state.ts';

const SAMPLE_ITEMS: readonly ItemGridEntry[] = [
  { id: 'a', content: 'Alpha' },
  { id: 'b', content: 'Beta' },
];

describe('itemGridState', () => {
  it('clamps tracks into [1, 12] and defaults to 3', () => {
    expect(itemGridState.clampTracks(undefined)).toBe(3);
    expect(itemGridState.clampTracks(0)).toBe(1);
    expect(itemGridState.clampTracks(-5)).toBe(1);
    expect(itemGridState.clampTracks(4.9)).toBe(4);
    expect(itemGridState.clampTracks(20)).toBe(12);
    expect(itemGridState.clampTracks(12)).toBe(12);
    expect(itemGridState.clampTracks(1)).toBe(1);
  });

  it('resolves skeleton counts for empty, loading, and idle states', () => {
    expect(itemGridState.resolveSkeletonCount({ items: [] }, 3)).toBe(6);
    expect(
      itemGridState.resolveSkeletonCount({ items: [], skeletonCount: 4 }, 3)
    ).toBe(4);
    expect(
      itemGridState.resolveSkeletonCount({ items: [], skeletonCount: 0 }, 3)
    ).toBe(1);
    expect(
      itemGridState.resolveSkeletonCount({ items: [], skeletonCount: 40 }, 3)
    ).toBe(24);
    expect(
      itemGridState.resolveSkeletonCount(
        { items: SAMPLE_ITEMS, loading: true },
        4
      )
    ).toBe(4);
    expect(
      itemGridState.resolveSkeletonCount(
        { items: SAMPLE_ITEMS, loading: true, skeletonCount: 2.9 },
        4
      )
    ).toBe(2);
    expect(
      itemGridState.resolveSkeletonCount(
        { items: SAMPLE_ITEMS, loading: false },
        4
      )
    ).toBe(0);
    expect(itemGridState.resolveSkeletonCount({ items: SAMPLE_ITEMS }, 4)).toBe(
      0
    );
  });

  it('resolves default and explicit config values', () => {
    expect(itemGridState.resolveConfig({ items: [] })).toEqual({
      orientation: 'vertical',
      tracks: 3,
      elevation: 1,
      spacing: 'md',
      collapsible: true,
      allowOrientationToggle: false,
      threshold: 120,
    });

    expect(
      itemGridState.resolveConfig({
        items: SAMPLE_ITEMS,
        orientation: 'horizontal',
        tracks: 2,
        elevation: 3,
        spacing: 'lg',
        collapsible: false,
        allowOrientationToggle: true,
        loadThreshold: -10,
      })
    ).toEqual({
      orientation: 'horizontal',
      tracks: 2,
      elevation: 3,
      spacing: 'lg',
      collapsible: false,
      allowOrientationToggle: true,
      threshold: 0,
    });

    expect(
      itemGridState.resolveConfig({ items: [], loadThreshold: 45.8 }).threshold
    ).toBe(45);
  });

  it('detects scroll end in both vertical and horizontal orientations', () => {
    expect(
      itemGridState.isNearScrollEnd(
        { scrollTop: 380, clientHeight: 200, scrollHeight: 700 },
        'vertical',
        120
      )
    ).toBe(true);
    expect(
      itemGridState.isNearScrollEnd(
        { scrollTop: 379, clientHeight: 200, scrollHeight: 700 },
        'vertical',
        120
      )
    ).toBe(false);
    expect(
      itemGridState.isNearScrollEnd(
        { scrollTop: 0, clientHeight: 0, scrollHeight: 0 },
        'vertical',
        120
      )
    ).toBe(false);

    expect(
      itemGridState.isNearScrollEnd(
        { scrollLeft: 480, clientWidth: 300, scrollWidth: 900 },
        'horizontal',
        120
      )
    ).toBe(true);
    expect(
      itemGridState.isNearScrollEnd(
        { scrollLeft: 479, clientWidth: 300, scrollWidth: 900 },
        'horizontal',
        120
      )
    ).toBe(false);
    expect(
      itemGridState.isNearScrollEnd(
        { scrollLeft: 0, clientWidth: 0, scrollWidth: 0 },
        'horizontal',
        120
      )
    ).toBe(false);
  });

  it('observes sentinel intersections and cleans up safely', () => {
    const onReach = vi.fn();
    expect(itemGridState.observeSentinel(null, onReach, 100)).toBeUndefined();

    class FakeElement {
      closest(sel: string) {
        return sel === '.ig_viewport' ? this : null;
      }
    }

    const ioCapture: {
      cb:
        ((entries: ReadonlyArray<{ isIntersecting: boolean }>) => void) | null;
      opts: { root: unknown; rootMargin: string } | null;
    } = { cb: null, opts: null };
    const observe = vi.fn();
    const disconnect = vi.fn();

    class FakeIO {
      constructor(
        cb: (entries: ReadonlyArray<{ isIntersecting: boolean }>) => void,
        opts: { root: unknown; rootMargin: string }
      ) {
        ioCapture.cb = cb;
        ioCapture.opts = opts;
      }
      observe = observe;
      disconnect = disconnect;
    }

    const origEl = globalThis.Element;
    const origIo = globalThis.IntersectionObserver;
    Object.defineProperty(globalThis, 'Element', {
      value: FakeElement,
      configurable: true,
    });
    Object.defineProperty(globalThis, 'IntersectionObserver', {
      value: undefined,
      configurable: true,
    });

    const fakeNode = new FakeElement();
    expect(
      itemGridState.observeSentinel(fakeNode, onReach, 80)
    ).toBeUndefined();

    Object.defineProperty(globalThis, 'IntersectionObserver', {
      value: FakeIO,
      configurable: true,
    });

    try {
      const cleanup = itemGridState.observeSentinel(fakeNode, onReach, 80);
      expect(typeof cleanup).toBe('function');
      expect(observe).toHaveBeenCalledWith(fakeNode);
      expect(ioCapture.opts).toEqual({ root: fakeNode, rootMargin: '80px' });

      ioCapture.cb?.([{ isIntersecting: false }]);
      expect(onReach).not.toHaveBeenCalled();

      ioCapture.cb?.([{ isIntersecting: false }, { isIntersecting: true }]);
      expect(onReach).toHaveBeenCalledTimes(1);

      const setCol = vi.fn();
      const setOri = vi.fn();
      const onLoadMore = vi.fn();
      const handlers = itemGridState.createHandlers(
        { items: SAMPLE_ITEMS, hasMore: true, onLoadMore },
        { collapsed: false, orientation: 'vertical', threshold: 60 },
        { setCol, setOri }
      );
      handlers.onToggleCollapse();
      expect(setCol).toHaveBeenCalledWith(true);
      handlers.onToggleOrientation();
      expect(setOri).toHaveBeenCalledWith('horizontal');
      const sentinelCleanup = handlers.sentinelRef(
        fakeNode as unknown as HTMLDivElement
      );
      expect(typeof sentinelCleanup).toBe('function');
      expect(ioCapture.opts).toEqual({ root: fakeNode, rootMargin: '60px' });
      ioCapture.cb?.([{ isIntersecting: true }]);
      expect(onLoadMore).toHaveBeenCalledTimes(1);
      sentinelCleanup?.();

      cleanup?.();
      expect(disconnect).toHaveBeenCalledTimes(2);
    } finally {
      Object.defineProperty(globalThis, 'Element', {
        value: origEl,
        configurable: true,
      });
      Object.defineProperty(globalThis, 'IntersectionObserver', {
        value: origIo,
        configurable: true,
      });
    }
  });

  it('builds skeleton IDs, toggles orientation, and evaluates helper predicates', () => {
    expect(itemGridState.buildSkeletonIds(3)).toEqual(['sk-0', 'sk-1', 'sk-2']);
    expect(itemGridState.buildSkeletonIds(0)).toEqual([]);

    expect(itemGridState.toggleOrientation('vertical')).toBe('horizontal');
    expect(itemGridState.toggleOrientation('horizontal')).toBe('vertical');

    const load = vi.fn();
    expect(
      itemGridState.canLoadMore({
        items: SAMPLE_ITEMS,
        hasMore: true,
        loading: false,
        onLoadMore: load,
      })
    ).toBe(true);
    expect(
      itemGridState.canLoadMore({
        items: SAMPLE_ITEMS,
        hasMore: true,
        loading: true,
        onLoadMore: load,
      })
    ).toBe(false);
    expect(
      itemGridState.canLoadMore({
        items: SAMPLE_ITEMS,
        hasMore: false,
        onLoadMore: load,
      })
    ).toBe(false);
    expect(
      itemGridState.canLoadMore({ items: SAMPLE_ITEMS, hasMore: true })
    ).toBe(false);

    const noCtrlCfg = itemGridState.resolveConfig({
      items: [],
      collapsible: false,
      allowOrientationToggle: false,
    });
    expect(itemGridState.hasHeader({ items: [] }, noCtrlCfg)).toBe(false);
    expect(
      itemGridState.hasHeader({ items: [], title: 'Catalog' }, noCtrlCfg)
    ).toBe(true);
    expect(
      itemGridState.hasHeader(
        { items: [] },
        itemGridState.resolveConfig({ items: [], collapsible: true })
      )
    ).toBe(true);
    expect(
      itemGridState.hasHeader(
        { items: [] },
        itemGridState.resolveConfig({
          items: [],
          collapsible: false,
          allowOrientationToggle: true,
        })
      )
    ).toBe(true);

    expect(itemGridState.resolveViewportId({ items: [], id: 'courses' })).toBe(
      'courses-viewport'
    );
    expect(
      itemGridState.resolveViewportId({ items: [], dataTestId: 'my-grid' })
    ).toBe('my-grid-viewport');
    expect(itemGridState.resolveViewportId({ items: [] })).toBe(
      'item-grid-viewport'
    );

    let reads = 0;
    const volatileHandlers = itemGridState.createHandlers(
      {
        items: SAMPLE_ITEMS,
        hasMore: true,
        get onLoadMore() {
          reads += 1;
          return reads === 1 ? () => undefined : undefined;
        },
      },
      { collapsed: false, orientation: 'vertical', threshold: 40 },
      { setCol: vi.fn(), setOri: vi.fn() }
    );
    expect(volatileHandlers.triggerMore()).toBeUndefined();
  });
});
