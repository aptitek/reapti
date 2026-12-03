import { describe, expect, it, vi } from 'vitest';
import { runtimeDom } from '../../../../src/lib/dom/runtime.ts';

describe('runtimeDom', () => {
  it('stores and updates values in a state slot', () => {
    const slot = runtimeDom.createStateSlot<number | undefined>(10);
    expect(slot.get()).toBe(10);
    slot.set(42);
    expect(slot.get()).toBe(42);
    slot.set(undefined);
    expect(slot.get()).toBe(10);
  });

  it('schedules and cancels animation frames cleanly', () => {
    const origRaf = Reflect.get(globalThis, 'requestAnimationFrame');
    const origCancel = Reflect.get(globalThis, 'cancelAnimationFrame');
    const captured: { fn?: FrameRequestCallback } = {};
    const reqSpy = vi.fn((cb: FrameRequestCallback) => {
      captured.fn = cb;
      return 7;
    });
    const cancelSpy = vi.fn();
    Reflect.set(globalThis, 'requestAnimationFrame', reqSpy);
    Reflect.set(globalThis, 'cancelAnimationFrame', cancelSpy);

    const raf = runtimeDom.createRafDriver();
    expect(raf.isActive()).toBe(false);
    raf.cancel();
    expect(cancelSpy).not.toHaveBeenCalled();

    const onFrame = vi.fn();
    raf.schedule(onFrame);
    expect(raf.isActive()).toBe(true);
    raf.cancel();
    expect(cancelSpy).toHaveBeenCalledWith(7);
    expect(raf.isActive()).toBe(false);

    raf.schedule(onFrame);
    captured.fn?.(16);
    expect(onFrame).toHaveBeenCalledWith(16);
    expect(raf.isActive()).toBe(false);

    Reflect.set(globalThis, 'requestAnimationFrame', undefined);
    raf.schedule(onFrame);
    expect(raf.isActive()).toBe(false);

    Reflect.set(globalThis, 'requestAnimationFrame', origRaf);
    Reflect.set(globalThis, 'cancelAnimationFrame', origCancel);
  });

  it('identifies activation keys, reduced motion, and item positions', () => {
    expect(runtimeDom.isActivationKey('Enter')).toBe(true);
    expect(runtimeDom.isActivationKey(' ')).toBe(true);
    expect(runtimeDom.isActivationKey('Escape')).toBe(false);

    expect(runtimeDom.prefersReducedMotion()).toBe(false);
    const origWin = Reflect.get(globalThis, 'window');
    Reflect.set(globalThis, 'window', {
      matchMedia: () => ({ matches: true }),
    });
    expect(runtimeDom.prefersReducedMotion()).toBe(true);
    Reflect.set(globalThis, 'window', {});
    expect(runtimeDom.prefersReducedMotion()).toBe(false);
    Reflect.set(globalThis, 'window', origWin);

    expect(runtimeDom.resolveItemPosition(0, 1)).toBe('only');
    expect(runtimeDom.resolveItemPosition(0, 3)).toBe('first');
    expect(runtimeDom.resolveItemPosition(1, 3)).toBe('middle');
    expect(runtimeDom.resolveItemPosition(2, 3)).toBe('last');
  });

  it('observes element intersection and disconnects on cleanup', () => {
    const cleanupNull = runtimeDom.observeIntersection(null, () => undefined);
    expect(cleanupNull()).toBeUndefined();

    const cbBox: { fn?: IntersectionObserverCallback } = {};
    const observeSpy = vi.fn();
    const disconnectSpy = vi.fn();
    const origIo = Reflect.get(globalThis, 'IntersectionObserver');

    class MockIO {
      constructor(cb: IntersectionObserverCallback) {
        cbBox.fn = cb;
      }
      observe = observeSpy;
      disconnect = disconnectSpy;
    }
    Reflect.set(globalThis, 'IntersectionObserver', MockIO);

    const el = { closest: () => null } as unknown as HTMLElement;
    const onEnter = vi.fn();
    const stop = runtimeDom.observeIntersection(el, onEnter, {
      rootSelector: '.missing',
      rootMargin: '50px',
    });
    expect(observeSpy).toHaveBeenCalledWith(el);

    const mockObs = {
      disconnect: disconnectSpy,
    } as unknown as IntersectionObserver;
    cbBox.fn?.(
      [{ isIntersecting: false } as IntersectionObserverEntry],
      mockObs
    );
    expect(onEnter).not.toHaveBeenCalled();

    cbBox.fn?.(
      [
        { isIntersecting: false } as IntersectionObserverEntry,
        { isIntersecting: true } as IntersectionObserverEntry,
      ],
      mockObs
    );
    expect(onEnter).toHaveBeenCalledTimes(1);
    expect(disconnectSpy).toHaveBeenCalledTimes(1);

    stop();
    expect(disconnectSpy).toHaveBeenCalledTimes(2);

    const stopDefault = runtimeDom.observeIntersection(el, onEnter);
    stopDefault();
    expect(disconnectSpy).toHaveBeenCalledTimes(3);

    expect(
      runtimeDom.observeVisibility(null, () => undefined)()
    ).toBeUndefined();
    const visEvents: boolean[] = [];
    const stopVis = runtimeDom.observeVisibility(el, (v) => visEvents.push(v));
    cbBox.fn?.(
      [
        { isIntersecting: false } as IntersectionObserverEntry,
        { isIntersecting: true } as IntersectionObserverEntry,
      ],
      mockObs
    );
    expect(visEvents).toEqual([false, true]);
    stopVis();
    expect(disconnectSpy).toHaveBeenCalledTimes(4);
    Reflect.set(globalThis, 'IntersectionObserver', origIo);
  });
});
