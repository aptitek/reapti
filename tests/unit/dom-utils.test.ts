import { describe, expect, it } from 'vitest';
import { domUtils } from '../../src/theme/dom-utils.ts';

describe('dom-utils shared helpers', () => {
  it('safely reads properties, numbers, calls methods, clamps, and pads', () => {
    expect(domUtils.prop({ a: 1 }, 'a')).toBe(1);
    expect(domUtils.prop(null, 'a')).toBeNull();
    expect(domUtils.num({ x: 42, y: 'no' }, 'x')).toBe(42);
    expect(domUtils.num({ y: 'no' }, 'y')).toBe(0);
    expect(domUtils.call({ fn: (n: number) => n + 1 }, 'fn', 4)).toBe(5);
    expect(domUtils.call({ fn: 123 }, 'fn', 4)).toBeNull();
    expect(domUtils.closest({ closest: (s: string) => s }, '.x')).toBe('.x');
    expect(domUtils.closest(null, '.x')).toBeNull();
    expect(domUtils.clamp(15, 0, 10)).toBe(10);
    expect(domUtils.clamp(-3, 0, 10)).toBe(0);
    expect(domUtils.pad2(7)).toBe('07');
    expect(domUtils.pad2(7.9)).toBe('07');
    expect(domUtils.pad2(-2)).toBe('00');
    expect(domUtils.asElement(null)).toBeNull();
    expect(domUtils.getDocRoot()).toBeNull();
    expect(domUtils.readCssVars(null)).toBeUndefined();
    const prevCs = globalThis.getComputedStyle;
    Reflect.set(globalThis, 'getComputedStyle', () => ({
      getPropertyValue: () => 'ok',
    }));
    try {
      expect(domUtils.readCssVars(null)).toBeUndefined();
    } finally {
      Reflect.set(globalThis, 'getComputedStyle', prevCs);
    }
    const id = domUtils.requestTick(() => {});
    domUtils.cancelTick(id);
    expect(typeof domUtils.watchResize(null, () => {})).toBe('function');
    expect(typeof domUtils.watchTheme(() => {})).toBe('function');
    expect(typeof domUtils.watchVisibility(null, () => {})).toBe('function');
    const visEvents: boolean[] = [];
    const prevIo = globalThis.IntersectionObserver;
    const ioBox: {
      cb?: (entries: Array<{ isIntersecting: boolean }>) => void;
    } = {};
    let ioOpts: IntersectionObserverInit | undefined;
    let observedEl: Element | null = null;
    let disconnected = 0;
    Reflect.set(
      globalThis,
      'IntersectionObserver',
      class {
        constructor(
          cb: (entries: Array<{ isIntersecting: boolean }>) => void,
          opts?: IntersectionObserverInit
        ) {
          ioBox.cb = cb;
          ioOpts = opts;
        }
        observe(el: Element) {
          observedEl = el;
        }
        disconnect() {
          disconnected += 1;
        }
      }
    );
    try {
      const targetEl = {} as Element;
      const stopVis = domUtils.watchVisibility(targetEl, (v) =>
        visEvents.push(v)
      );
      ioBox.cb?.([{ isIntersecting: false }, { isIntersecting: true }]);
      stopVis();
      expect(ioOpts).toEqual({ threshold: 0.01 });
      expect(observedEl).toBe(targetEl);
      expect(visEvents).toEqual([false, true]);
      expect(disconnected).toBe(1);
    } finally {
      Reflect.set(globalThis, 'IntersectionObserver', prevIo);
    }

    expect(domUtils.readCachedRect(null)).toBeUndefined();
    expect(domUtils.readCachedRect({})).toBeUndefined();
    let reads = 0;
    const rectHost = {
      getBoundingClientRect: () => {
        reads += 1;
        return { left: reads, top: 2, width: 100, height: 50 };
      },
    };
    expect(domUtils.readCachedRect(rectHost)).toEqual({
      left: 1,
      top: 2,
      width: 100,
      height: 50,
    });
    expect(domUtils.readCachedRect(rectHost)).toEqual({
      left: 1,
      top: 2,
      width: 100,
      height: 50,
    });
    expect(reads).toBe(1);
    expect(domUtils.readCachedRect(undefined)).toBeUndefined();
    domUtils.clearCachedRect(null);
    domUtils.clearCachedRect(undefined);
    domUtils.clearCachedRect({});
    expect(domUtils.readCachedRect(rectHost)).toEqual({
      left: 1,
      top: 2,
      width: 100,
      height: 50,
    });
    expect(reads).toBe(1);
    domUtils.clearCachedRect(rectHost);
    expect(domUtils.readCachedRect(rectHost)).toEqual({
      left: 2,
      top: 2,
      width: 100,
      height: 50,
    });
    expect(reads).toBe(2);
  });
});
