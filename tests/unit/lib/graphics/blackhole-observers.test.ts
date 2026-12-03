import { afterEach, describe, expect, it, vi } from 'vitest';
import { blackholeObservers } from '../../../../src/lib/graphics/blackhole-observers.ts';
import { DEFAULT_BLACKHOLE_PALETTE } from '../../../../src/lib/graphics/blackhole-simulation.ts';

afterEach(() => {
  vi.restoreAllMocks();
});

describe('blackholeObservers', () => {
  it('measures canvas with capped DPR and reads fallback or computed palette', () => {
    const attrs = new Map<string, string>();
    const host = {
      getBoundingClientRect: () => ({ width: 200, height: 300 }) as DOMRect,
      setAttribute: (k: string, v: string) => void attrs.set(k, v),
    };
    const m = blackholeObservers.measureAndSyncCanvas(host);
    expect(m.cssWidth).toBe(200);
    expect(m.cssHeight).toBe(300);
    expect(attrs.get('width')).toBe('200');
    expect(attrs.get('height')).toBe('300');
    expect(blackholeObservers.readElementPalette(host)).toEqual(
      DEFAULT_BLACKHOLE_PALETTE
    );

    expect(blackholeObservers.resolveBlackholeRoot(host)).toBeNull();
    const closestEl = { id: 'back' } as unknown as Element;
    expect(
      blackholeObservers.resolveBlackholeRoot({
        ...host,
        closest: () => closestEl,
      })
    ).toBe(closestEl);
    expect(
      blackholeObservers.resolveBlackholeRoot({
        ...host,
        parentElement: closestEl,
      })
    ).toBe(closestEl);
    expect(
      blackholeObservers.bindBlackholeObservers(host, {
        onResize: () => {},
        onVisibility: () => {},
      })()
    ).toBeUndefined();

    const origEl = globalThis.Element;
    const origCs = globalThis.getComputedStyle;
    class FakeEl {}
    Reflect.set(globalThis, 'Element', FakeEl);
    Reflect.set(globalThis, 'getComputedStyle', () => ({
      getPropertyValue: (k: string) => (k === '--theme-scrim' ? '#112233' : ''),
    }));
    try {
      const domHost = Object.assign(new FakeEl(), host);
      const pal = blackholeObservers.readElementPalette(domHost);
      expect(pal.voidSurface).toBe('#112233');
    } finally {
      Reflect.set(globalThis, 'Element', origEl);
      Reflect.set(globalThis, 'getComputedStyle', origCs);
    }
  });

  it('binds ResizeObserver and IntersectionObserver and cleans both up', () => {
    const origRo = globalThis.ResizeObserver;
    const origIo = globalThis.IntersectionObserver;
    const cbs: {
      ro?: () => void;
      io?: (entries: Array<{ isIntersecting: boolean }>) => void;
    } = {};
    const roDisconnect = vi.fn();
    const ioDisconnect = vi.fn();
    Reflect.set(
      globalThis,
      'ResizeObserver',
      class {
        constructor(cb: () => void) {
          cbs.ro = cb;
        }
        observe() {}
        disconnect() {
          roDisconnect();
        }
      }
    );
    Reflect.set(
      globalThis,
      'IntersectionObserver',
      class {
        constructor(cb: (entries: Array<{ isIntersecting: boolean }>) => void) {
          cbs.io = cb;
        }
        observe() {}
        disconnect() {
          ioDisconnect();
        }
      }
    );
    try {
      const onResize = vi.fn();
      const onVisibility = vi.fn();
      const stop = blackholeObservers.bindBlackholeObservers(
        {
          parentElement: {} as Element,
          getBoundingClientRect: () => ({ width: 120, height: 180 }) as DOMRect,
          setAttribute: () => {},
        },
        { onResize, onVisibility }
      );
      cbs.ro?.();
      cbs.io?.([{ isIntersecting: false }]);
      expect(onResize).toHaveBeenCalledTimes(1);
      expect(onVisibility).toHaveBeenCalledWith(false);
      stop();
      expect(roDisconnect).toHaveBeenCalledTimes(1);
      expect(ioDisconnect).toHaveBeenCalledTimes(1);
    } finally {
      Reflect.set(globalThis, 'ResizeObserver', origRo);
      Reflect.set(globalThis, 'IntersectionObserver', origIo);
    }
  });
});
