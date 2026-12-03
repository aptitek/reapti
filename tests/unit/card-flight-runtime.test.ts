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
      value: { matchMedia: () => ({ matches: true }) },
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
});
