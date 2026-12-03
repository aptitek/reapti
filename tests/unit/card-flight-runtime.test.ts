import { describe, expect, it, vi } from 'vitest';
import { cardFlightRuntime } from '../../src/theme/card-flight-runtime';

function makeFlightHost(left: number, top: number, size = { w: 148, h: 207 }) {
  const attrs = new Map<string, string>();
  const listeners = new Map<string, () => void>();
  const animate = vi.fn(() => ({
    addEventListener: (type: string, fn: () => void) =>
      void listeners.set(type, fn),
  }));
  const host = {
    getBoundingClientRect: () => ({
      left,
      top,
      width: size.w,
      height: size.h,
    }),
    animate,
    setAttribute: (k: string, v: string) => void attrs.set(k, v),
  };
  return { host, attrs, animate, listeners };
}

describe('cardFlightRuntime', () => {
  it('slides newly mounted cards smoothly from their previous card snapshot and clears data-sliding on finish', () => {
    const src = makeFlightHost(20, 300);
    const dst = makeFlightHost(220, 100);
    const zero = makeFlightHost(0, 0, { w: 0, h: 0 }).host;

    cardFlightRuntime.snapshotCard('slide-1', null);
    cardFlightRuntime.snapshotCard('slide-1', zero);
    cardFlightRuntime.snapshotCard('slide-1', src.host);

    cardFlightRuntime.trackCard('slide-1', null);
    cardFlightRuntime.trackCard('slide-1', zero);
    cardFlightRuntime.trackCard('slide-1', dst.host);

    expect(dst.attrs.get('data-sliding')).toBe('true');
    expect(dst.animate).toHaveBeenCalledWith(
      [{ translate: '-200px 200px' }, { translate: '0px 0px' }],
      { duration: 320, easing: 'cubic-bezier(0.2, 0.9, 0.25, 1)' }
    );

    dst.listeners.get('finish')?.();
    expect(dst.attrs.get('data-sliding')).toBe('false');

    cardFlightRuntime.trackCard('slide-1', dst.host);
    expect(dst.animate).toHaveBeenCalledTimes(1);
  });

  it('slides newly drawn cards from a recent deck snapshot and ignores sub-threshold moves', () => {
    const deck = makeFlightHost(50, 40);
    const handSlot = makeFlightHost(300, 340);

    cardFlightRuntime.snapshotDeck(null);
    cardFlightRuntime.snapshotDeck(deck.host);
    cardFlightRuntime.trackCard('drawn-1', handSlot.host);

    expect(handSlot.animate).toHaveBeenCalledWith(
      [{ translate: '-250px -300px' }, { translate: '0px 0px' }],
      { duration: 320, easing: 'cubic-bezier(0.2, 0.9, 0.25, 1)' }
    );

    const tiny = makeFlightHost(51, 41);
    cardFlightRuntime.snapshotCard('tiny-1', deck.host);
    cardFlightRuntime.trackCard('tiny-1', tiny.host);
    expect(tiny.animate).not.toHaveBeenCalled();

    const exact = makeFlightHost(54, 40);
    cardFlightRuntime.snapshotCard('exact-1', deck.host);
    cardFlightRuntime.trackCard('exact-1', exact.host);
    expect(exact.animate).toHaveBeenCalledTimes(1);

    const noAnimHost = {
      getBoundingClientRect: () => ({
        left: 200,
        top: 200,
        width: 10,
        height: 0,
      }),
    };
    cardFlightRuntime.snapshotCard('no-anim', deck.host);
    cardFlightRuntime.trackCard('no-anim', noAnimHost);

    const nowSpy = vi.spyOn(Date, 'now');
    nowSpy.mockReturnValue(1000);
    cardFlightRuntime.snapshotDeck(deck.host);
    nowSpy.mockReturnValue(1901);
    const lateSlot = makeFlightHost(400, 400);
    cardFlightRuntime.trackCard('late-drawn', lateSlot.host);
    expect(lateSlot.animate).not.toHaveBeenCalled();
    nowSpy.mockRestore();

    const prevWin = globalThis.window;
    Object.defineProperty(globalThis, 'window', {
      configurable: true,
      value: {
        matchMedia: (query: string) => ({
          matches: query === '(prefers-reduced-motion: reduce)',
        }),
      },
    });
    try {
      const reduced = makeFlightHost(500, 500);
      cardFlightRuntime.snapshotCard('red-1', deck.host);
      cardFlightRuntime.trackCard('red-1', reduced.host);
      expect(reduced.animate).not.toHaveBeenCalled();
    } finally {
      Object.defineProperty(globalThis, 'window', {
        configurable: true,
        value: prevWin,
      });
    }
  });

  it('handles 1D rects, TTL boundary, null snapshots, host remounts, and minimal hosts safely', () => {
    const src = makeFlightHost(20, 20);
    const widthOnly = makeFlightHost(220, 20, { w: 10, h: 0 });
    cardFlightRuntime.snapshotCard('w-only', src.host);
    cardFlightRuntime.trackCard('w-only', widthOnly.host);
    expect(widthOnly.animate).toHaveBeenCalledTimes(1);

    const heightOnly = makeFlightHost(220, 20, { w: 0, h: 10 });
    cardFlightRuntime.snapshotCard('h-only', src.host);
    cardFlightRuntime.trackCard('h-only', heightOnly.host);
    expect(heightOnly.animate).toHaveBeenCalledTimes(1);

    cardFlightRuntime.snapshotCard('keep-card', src.host);
    cardFlightRuntime.snapshotCard('keep-card', null);
    const keepDst = makeFlightHost(220, 20);
    cardFlightRuntime.trackCard('keep-card', keepDst.host);
    expect(keepDst.animate).toHaveBeenCalledTimes(1);

    const nowSpy = vi.spyOn(Date, 'now');
    nowSpy.mockReturnValue(5000);
    cardFlightRuntime.snapshotDeck(src.host);
    cardFlightRuntime.snapshotDeck(null);
    nowSpy.mockReturnValue(5900);
    const boundarySlot = makeFlightHost(220, 20);
    cardFlightRuntime.trackCard('ttl-boundary', boundarySlot.host);
    expect(boundarySlot.animate).toHaveBeenCalledTimes(1);
    nowSpy.mockRestore();

    let dynLeft = 100;
    const remountAnim = vi.fn(() => undefined);
    const remountHost = {
      getBoundingClientRect: () => ({
        left: dynLeft,
        top: 100,
        width: 100,
        height: 140,
      }),
      animate: remountAnim,
    };
    cardFlightRuntime.trackCard('remount-card', remountHost);
    dynLeft = 300;
    cardFlightRuntime.trackCard('remount-card', remountHost);
    expect(remountAnim).not.toHaveBeenCalled();

    const movedTarget = makeFlightHost(500, 100);
    cardFlightRuntime.trackCard('remount-card', movedTarget.host);
    expect(movedTarget.animate).toHaveBeenCalledWith(
      [{ translate: '-200px 0px' }, { translate: '0px 0px' }],
      { duration: 320, easing: 'cubic-bezier(0.2, 0.9, 0.25, 1)' }
    );

    const firstMount = makeFlightHost(50, 50);
    const secondMount = makeFlightHost(250, 50);
    cardFlightRuntime.trackCard('mount-chain', firstMount.host);
    cardFlightRuntime.trackCard('mount-chain', secondMount.host);
    expect(secondMount.animate).toHaveBeenCalledWith(
      [{ translate: '-200px 0px' }, { translate: '0px 0px' }],
      { duration: 320, easing: 'cubic-bezier(0.2, 0.9, 0.25, 1)' }
    );

    const prevWin = globalThis.window;
    Object.defineProperty(globalThis, 'window', {
      configurable: true,
      value: {},
    });
    try {
      const noAttrListeners = new Map<string, () => void>();
      const noAttrHost = {
        getBoundingClientRect: () => ({
          left: 300,
          top: 300,
          width: 100,
          height: 100,
        }),
        animate: vi.fn(() => ({
          addEventListener: (t: string, fn: () => void) =>
            void noAttrListeners.set(t, fn),
        })),
      };
      cardFlightRuntime.snapshotCard('min-host', src.host);
      expect(() =>
        cardFlightRuntime.trackCard('min-host', noAttrHost)
      ).not.toThrow();
      expect(() => noAttrListeners.get('finish')?.()).not.toThrow();

      const emptyAnimHost = {
        getBoundingClientRect: () => ({
          left: 300,
          top: 300,
          width: 100,
          height: 100,
        }),
        animate: vi.fn(() => ({})),
      };
      cardFlightRuntime.snapshotCard('empty-anim', src.host);
      expect(() =>
        cardFlightRuntime.trackCard('empty-anim', emptyAnimHost)
      ).not.toThrow();
    } finally {
      Object.defineProperty(globalThis, 'window', {
        configurable: true,
        value: prevWin,
      });
    }
  });
});
