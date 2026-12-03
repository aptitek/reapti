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
    const closestSpy = vi.fn((selector: string) =>
      selector === '[data-blackhole="true"]' ? closestEl : null
    );
    expect(
      blackholeObservers.resolveBlackholeRoot({
        ...host,
        closest: closestSpy,
      })
    ).toBe(closestEl);
    expect(closestSpy).toHaveBeenCalledWith('[data-blackhole="true"]');
    expect(
      blackholeObservers.resolveBlackholeRoot({
        ...host,
        closest: () => null,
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
    const csSpy = vi.fn(() => ({
      getPropertyValue: (k: string) => (k === '--theme-scrim' ? '#112233' : ''),
    }));
    Reflect.set(globalThis, 'Element', FakeEl);
    Reflect.set(globalThis, 'getComputedStyle', csSpy);
    try {
      expect(blackholeObservers.readElementPalette(host)).toEqual(
        DEFAULT_BLACKHOLE_PALETTE
      );
      expect(csSpy).not.toHaveBeenCalled();

      const domHost = Object.assign(new FakeEl(), host);
      const pal = blackholeObservers.readElementPalette(domHost);
      expect(pal.voidSurface).toBe('#112233');
      expect(csSpy).toHaveBeenCalledTimes(1);

      Reflect.set(globalThis, 'getComputedStyle', undefined);
      expect(blackholeObservers.readElementPalette(domHost)).toEqual(
        DEFAULT_BLACKHOLE_PALETTE
      );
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
    const roObserve = vi.fn();
    const roDisconnect = vi.fn();
    const ioDisconnect = vi.fn();
    Reflect.set(
      globalThis,
      'ResizeObserver',
      class {
        constructor(cb: () => void) {
          cbs.ro = cb;
        }
        observe(target: Element) {
          roObserve(target);
        }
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
      const parentEl = { id: 'parent' } as unknown as Element;
      const onResize = vi.fn();
      const onVisibility = vi.fn();
      const stop = blackholeObservers.bindBlackholeObservers(
        {
          parentElement: parentEl,
          getBoundingClientRect: () => ({ width: 120, height: 180 }) as DOMRect,
          setAttribute: () => {},
        },
        { onResize, onVisibility }
      );
      expect(roObserve).toHaveBeenCalledWith(parentEl);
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
