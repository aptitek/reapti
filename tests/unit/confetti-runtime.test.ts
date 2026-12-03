import { afterEach, describe, expect, it, vi } from 'vitest';
import type {
  ConfettiCanvasHost,
  ConfettiContext2D,
  ConfettiRef,
} from '../../src/theme/confetti-physics.ts';
import { confettiRuntime } from '../../src/theme/confetti-runtime.ts';

function createCtxStub() {
  const ops: string[] = [];
  const transforms: number[][] = [];
  const ctx = {
    clearRect: () => ops.push('clearRect'),
    save: () => ops.push('save'),
    restore: () => ops.push('restore'),
    translate: () => ops.push('translate'),
    rotate: () => ops.push('rotate'),
    scale: () => ops.push('scale'),
    beginPath: () => ops.push('beginPath'),
    closePath: () => ops.push('closePath'),
    moveTo: () => ops.push('moveTo'),
    lineTo: () => ops.push('lineTo'),
    arc: () => ops.push('arc'),
    fillRect: () => ops.push('fillRect'),
    fill: () => ops.push('fill'),
    setTransform: (...args: number[]) => transforms.push(args),
  } as unknown as ConfettiContext2D;
  return { ctx, ops, transforms };
}

function createCanvasStub(w = 400, h = 200) {
  const { ctx, ops, transforms } = createCtxStub();
  const host: ConfettiCanvasHost = {
    width: w,
    height: h,
    clientWidth: w,
    clientHeight: h,
    getContext: () => ctx,
  };
  return { host, ctx, ops, transforms };
}

const origWin = globalThis.window;
const origDoc = globalThis.document;
const origMatchMedia = globalThis.matchMedia;
const origRaf = globalThis.requestAnimationFrame;
const origCaf = globalThis.cancelAnimationFrame;

afterEach(() => {
  Object.defineProperty(globalThis, 'window', {
    value: origWin,
    configurable: true,
    writable: true,
  });
  Object.defineProperty(globalThis, 'document', {
    value: origDoc,
    configurable: true,
    writable: true,
  });
  Object.defineProperty(globalThis, 'matchMedia', {
    value: origMatchMedia,
    configurable: true,
    writable: true,
  });
  Object.defineProperty(globalThis, 'requestAnimationFrame', {
    value: origRaf,
    configurable: true,
    writable: true,
  });
  Object.defineProperty(globalThis, 'cancelAnimationFrame', {
    value: origCaf,
    configurable: true,
    writable: true,
  });
  vi.restoreAllMocks();
});

function installRafMock() {
  const rafQueue: Array<(now: number) => void> = [];
  const cancelled: number[] = [];
  Object.defineProperty(globalThis, 'requestAnimationFrame', {
    value: (cb: (now: number) => void) => {
      rafQueue.push(cb);
      return rafQueue.length;
    },
    configurable: true,
    writable: true,
  });
  Object.defineProperty(globalThis, 'cancelAnimationFrame', {
    value: (id: number) => cancelled.push(id),
    configurable: true,
    writable: true,
  });
  return { rafQueue, cancelled };
}

describe('confettiRuntime', () => {
  it('creates an instance, fires bursts, steps until idle, resizes, resets, and destroys', () => {
    const { rafQueue, cancelled } = installRafMock();
    Object.defineProperty(globalThis, 'window', {
      value: { devicePixelRatio: 2, innerWidth: 1000, innerHeight: 500 },
      configurable: true,
      writable: true,
    });

    const { host, transforms } = createCanvasStub(300, 150);
    let idleCount = 0;
    const inst = confettiRuntime.createInstance(host, {
      options: { particleCount: 4, ticks: 1 },
      globalOptions: { resize: false },
      onIdle: () => {
        idleCount += 1;
      },
    });
    expect(inst).not.toBeNull();
    if (!inst) return;
    expect(host.width).toBe(300);
    expect(host.height).toBe(150);
    expect(transforms[0]).toEqual([1, 0, 0, 1, 0, 0]);

    inst.fire();
    expect(inst.getParticleCount()).toBe(4);
    expect(rafQueue).toHaveLength(1);

    // Firing again while loop is active does not schedule duplicate rAF
    inst.fire({ particleCount: 2, ticks: 1 });
    expect(inst.getParticleCount()).toBe(6);
    expect(rafQueue).toHaveLength(1);

    // Hidden document defers stepping without draining particles
    Object.defineProperty(globalThis, 'document', {
      value: { hidden: true },
      configurable: true,
      writable: true,
    });
    inst.renderStep();
    expect(inst.getParticleCount()).toBe(6);
    Object.defineProperty(globalThis, 'document', {
      value: { hidden: false },
      configurable: true,
      writable: true,
    });

    // Step 1 advances ticks from 0 -> 1
    inst.renderStep();
    expect(inst.getParticleCount()).toBe(6);
    // Step 2 filters expired particles -> 0 and invokes onIdle
    inst.renderStep();
    expect(inst.getParticleCount()).toBe(0);
    expect(idleCount).toBe(1);

    inst.resize(500, 250);
    expect(host.width).toBe(500);
    expect(host.height).toBe(250);

    inst.fire({ particleCount: 3, ticks: 10 });
    expect(inst.getParticleCount()).toBe(3);
    inst.reset();
    expect(inst.getParticleCount()).toBe(0);
    expect(cancelled.length).toBeGreaterThan(0);

    inst.destroy();
    expect(
      confettiRuntime.createInstance({ getContext: () => null })
    ).toBeNull();
    expect(confettiRuntime.createInstance({})).toBeNull();
  });

  it('respects prefers-reduced-motion unless disabled in options', () => {
    const queries: string[] = [];
    Object.defineProperty(globalThis, 'matchMedia', {
      value: (q: string) => {
        queries.push(q);
        return { matches: true };
      },
      configurable: true,
      writable: true,
    });
    const { host } = createCanvasStub();
    const inst = confettiRuntime.createInstance(host, {
      options: { particleCount: 5 },
    });
    expect(inst).not.toBeNull();
    if (!inst) return;
    inst.fire();
    expect(queries).toContain('(prefers-reduced-motion: reduce)');
    expect(inst.getParticleCount()).toBe(0);

    inst.fire({ particleCount: 5, disableForReducedMotion: false });
    expect(inst.getParticleCount()).toBe(5);
    inst.fire({ particleCount: 80, disableForReducedMotion: false });
    inst.fire({ particleCount: 80, disableForReducedMotion: false });
    expect(inst.getParticleCount()).toBe(140);
    inst.destroy();
  });

  it('allows globalOptions to override reduced motion and resize', () => {
    Object.defineProperty(globalThis, 'matchMedia', {
      value: () => ({ matches: true }),
      configurable: true,
      writable: true,
    });
    const { host } = createCanvasStub();
    const instGlobalOff = confettiRuntime.createInstance(host, {
      globalOptions: { resize: false, disableForReducedMotion: false },
      options: { particleCount: 4 },
    });
    expect(instGlobalOff).not.toBeNull();
    if (!instGlobalOff) return;
    instGlobalOff.fire();
    expect(instGlobalOff.getParticleCount()).toBe(4);
    instGlobalOff.destroy();
  });

  it('uses default canvas size and pauses stepping while document is hidden', () => {
    const { rafQueue } = installRafMock();
    const { ctx } = createCtxStub();
    const fallbackHost: ConfettiCanvasHost = { getContext: () => ctx };
    const fbInst = confettiRuntime.createInstance(fallbackHost);
    expect(fallbackHost.width).toBe(300);
    expect(fallbackHost.height).toBe(150);
    expect(fbInst).not.toBeNull();
    if (!fbInst) return;
    fbInst.fire({ particleCount: 0, disableForReducedMotion: false });
    expect(rafQueue).toHaveLength(0);
    fbInst.fire({ particleCount: 2, ticks: 2, disableForReducedMotion: false });
    expect(rafQueue).toHaveLength(1);
    Object.defineProperty(globalThis, 'document', {
      value: { hidden: true },
      configurable: true,
      writable: true,
    });
    fbInst.renderStep();
    expect(fbInst.getParticleCount()).toBe(2);
    expect(rafQueue).toHaveLength(2);
    fbInst.destroy();
  });

  it('mounts canvas with object ref, callback ref, manualstart, and cleanup', () => {
    const { host } = createCanvasStub();
    const objRef: { current: ConfettiRef | null } = { current: null };
    const cleanup = confettiRuntime.mountCanvas(host, {
      ref: objRef,
      manualstart: false,
      options: { particleCount: 3 },
    });
    expect(objRef.current).not.toBeNull();
    expect(confettiRuntime.getInstance(host)?.getParticleCount()).toBe(3);
    expect(confettiRuntime.getInstance(null)).toBeUndefined();

    objRef.current?.reset();
    expect(confettiRuntime.getInstance(host)?.getParticleCount()).toBe(0);
    cleanup?.();
    expect(objRef.current).toBeNull();
    expect(confettiRuntime.getInstance(host)).toBeUndefined();

    const received: Array<ConfettiRef | null> = [];
    const cleanup2 = confettiRuntime.mountCanvas(host, {
      ref: (val) => received.push(val),
      manualstart: true,
      options: { particleCount: 5 },
    });
    expect(received).toHaveLength(1);
    expect(confettiRuntime.getInstance(host)?.getParticleCount()).toBe(0);
    cleanup2?.();
    expect(received[1]).toBeNull();

    expect(confettiRuntime.mountCanvas(null, {})).toBeUndefined();
    expect(
      confettiRuntime.mountCanvas({ getContext: () => null }, {})
    ).toBeUndefined();
  });

  it('computes normalized button origin and handles fireOverlay lifecycle', () => {
    Object.defineProperty(globalThis, 'window', {
      value: { innerWidth: 1000, innerHeight: 500, devicePixelRatio: 1 },
      configurable: true,
      writable: true,
    });
    expect(
      confettiRuntime.computeButtonOrigin({
        currentTarget: {
          getBoundingClientRect: () => ({
            left: 200,
            top: 100,
            width: 100,
            height: 50,
          }),
        },
      })
    ).toEqual({ x: 0.25, y: 0.25 });
    expect(confettiRuntime.computeButtonOrigin({})).toBeUndefined();

    Reflect.deleteProperty(globalThis, 'window');
    expect(
      confettiRuntime.computeButtonOrigin({
        currentTarget: {
          getBoundingClientRect: () => ({
            left: 0,
            top: 0,
            width: 10,
            height: 10,
          }),
        },
      })
    ).toBeUndefined();

    Reflect.deleteProperty(globalThis, 'document');
    expect(confettiRuntime.fireOverlay()).toBeNull();

    const { ctx } = createCtxStub();
    let removed = false;
    let appended = false;
    const overlayAttrs = new Map<string, string>();
    const overlayTags: string[] = [];
    const mockCanvas = {
      width: 300,
      height: 150,
      style: {} as Record<string, string>,
      setAttribute: (k: string, v: string) => {
        overlayAttrs.set(k, v);
      },
      getContext: () => ctx,
      remove: () => {
        removed = true;
      },
    };
    Object.defineProperty(globalThis, 'document', {
      value: {
        createElement: (tag: string) => {
          overlayTags.push(tag);
          return mockCanvas;
        },
        body: {
          appendChild: () => {
            appended = true;
          },
        },
      },
      configurable: true,
      writable: true,
    });
    const inst = confettiRuntime.fireOverlay({ particleCount: 0, zIndex: 555 });
    expect(overlayTags).toEqual(['canvas']);
    expect(overlayAttrs.get('class')).toBe('confetti_overlay_canvas');
    expect(overlayAttrs.get('aria-hidden')).toBe('true');
    expect(mockCanvas.style.zIndex).toBe('555');
    expect(appended).toBe(true);
    expect(removed).toBe(true);
    expect(inst?.getParticleCount()).toBe(0);

    removed = false;
    const instDefaultZ = confettiRuntime.fireOverlay({ particleCount: 2 });
    expect(mockCanvas.style.zIndex).toBe('9999');
    expect(removed).toBe(false);
    expect(instDefaultZ?.getParticleCount()).toBe(2);
    instDefaultZ?.destroy();

    const brokenDocCanvas = {
      style: {},
      setAttribute: () => undefined,
      getContext: () => null,
      remove: () => {
        removed = true;
      },
    };
    Object.defineProperty(globalThis, 'document', {
      value: {
        createElement: () => brokenDocCanvas,
        body: { appendChild: () => undefined },
      },
      configurable: true,
      writable: true,
    });
    expect(confettiRuntime.fireOverlay()).toBeNull();
  });

  it('reacts to ResizeObserver, MutationObserver theme updates, and rAF ticks', () => {
    const { rafQueue } = installRafMock();
    const resizeCbs: Array<
      (
        entries: Array<{ contentRect: { width: number; height: number } }>
      ) => void
    > = [];
    const themeCbs: Array<() => void> = [];
    const origRo = globalThis.ResizeObserver;
    const origMo = globalThis.MutationObserver;
    const origGetCs = globalThis.getComputedStyle;
    const origEl = globalThis.Element;

    class MockEl {}
    class MockRo {
      private cb: (
        entries: Array<{ contentRect: { width: number; height: number } }>
      ) => void;
      constructor(
        cb: (
          entries: Array<{ contentRect: { width: number; height: number } }>
        ) => void
      ) {
        this.cb = cb;
      }
      observe() {
        resizeCbs.push(this.cb);
      }
      disconnect() {}
    }
    class MockMo {
      private cb: () => void;
      constructor(cb: () => void) {
        this.cb = cb;
      }
      observe() {
        themeCbs.push(this.cb);
      }
      disconnect() {}
    }

    Object.defineProperty(globalThis, 'Element', {
      value: MockEl,
      configurable: true,
      writable: true,
    });
    Object.defineProperty(globalThis, 'ResizeObserver', {
      value: MockRo,
      configurable: true,
      writable: true,
    });
    Object.defineProperty(globalThis, 'MutationObserver', {
      value: MockMo,
      configurable: true,
      writable: true,
    });
    Object.defineProperty(globalThis, 'getComputedStyle', {
      value: () => ({
        getPropertyValue: (name: string) =>
          name === '--theme-primary' ? '#39ff14' : '',
      }),
      configurable: true,
      writable: true,
    });
    Object.defineProperty(globalThis, 'document', {
      value: { documentElement: new MockEl() },
      configurable: true,
      writable: true,
    });

    const { host } = createCanvasStub(200, 100);
    const parentEl = new MockEl() as unknown as Element;
    const observedHost: ConfettiCanvasHost = {
      ...host,
      parentElement: parentEl,
    };
    const inst = confettiRuntime.createInstance(observedHost, {
      options: { particleCount: 2, ticks: 2 },
    });
    expect(inst).not.toBeNull();
    resizeCbs.forEach((cb) =>
      cb([{ contentRect: { width: 420, height: 210 } }])
    );
    expect(observedHost.width).toBe(420);
    expect(observedHost.height).toBe(210);

    themeCbs.forEach((cb) => cb());
    inst?.fire();
    expect(inst?.getParticleCount()).toBe(2);
    // Run queued rAF callbacks until burst drains
    rafQueue.shift()?.(16);
    rafQueue.shift()?.(32);
    rafQueue.shift()?.(48);
    expect(inst?.getParticleCount()).toBe(0);
    inst?.destroy();

    Object.defineProperty(globalThis, 'ResizeObserver', {
      value: origRo,
      configurable: true,
      writable: true,
    });
    Object.defineProperty(globalThis, 'MutationObserver', {
      value: origMo,
      configurable: true,
      writable: true,
    });
    Object.defineProperty(globalThis, 'getComputedStyle', {
      value: origGetCs,
      configurable: true,
      writable: true,
    });
    Object.defineProperty(globalThis, 'Element', {
      value: origEl,
      configurable: true,
      writable: true,
    });
  });
});
