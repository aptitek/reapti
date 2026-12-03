import { afterEach, describe, expect, it, vi } from 'vitest';
import { blackholeRenderer } from '../../../../src/lib/graphics/blackhole-renderer.ts';
import { blackholeRuntime } from '../../../../src/lib/graphics/blackhole-runtime.ts';
import { blackholeSimulation } from '../../../../src/lib/graphics/blackhole-simulation.ts';

function createMockCanvas(hasCtx = true) {
  const gradient = { addColorStop: vi.fn() };
  const ctx = {
    fillStyle: '',
    strokeStyle: '',
    shadowColor: '',
    shadowBlur: 0,
    lineWidth: 0,
    lineDashOffset: 0,
    globalAlpha: 1,
    save: vi.fn(),
    restore: vi.fn(),
    setTransform: vi.fn(),
    translate: vi.fn(),
    scale: vi.fn(),
    rotate: vi.fn(),
    beginPath: vi.fn(),
    closePath: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
    quadraticCurveTo: vi.fn(),
    arc: vi.fn(),
    ellipse: vi.fn(),
    fill: vi.fn(),
    stroke: vi.fn(),
    fillRect: vi.fn(),
    setLineDash: vi.fn(),
    createRadialGradient: vi.fn(() => gradient),
    createLinearGradient: vi.fn(() => gradient),
  };
  const root = { tag: 'root' };
  const attrs = new Map<string, string>();
  const canvas = {
    parentElement: root,
    closest: vi.fn(() => root),
    getContext: vi.fn(() => (hasCtx ? ctx : null)),
    getBoundingClientRect: vi.fn(() => ({ width: 340, height: 476 })),
    setAttribute: vi.fn((k: string, v: string) => attrs.set(k, v)),
  };
  return {
    canvas: canvas as unknown as HTMLCanvasElement,
    root,
    ctx,
    attrs,
  };
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('blackholeRuntime', () => {
  it('returns undefined for null canvas or missing 2D context', () => {
    expect(blackholeRuntime.mount(null)).toBeUndefined();
    expect(blackholeRuntime.mountCanvas(null)).toBeUndefined();
    const { canvas } = createMockCanvas(false);
    expect(blackholeRuntime.mount(canvas)).toBeUndefined();
    expect(
      blackholeRuntime.mount({
        getBoundingClientRect: () => ({ width: 100, height: 100 }) as DOMRect,
        setAttribute: () => {},
      })
    ).toBeUndefined();
    expect(blackholeRuntime.getInstance(canvas)).toBeUndefined();
    const { ctx } = createMockCanvas(true);
    const orphanCleanup = blackholeRuntime.mount(
      {
        getContext: () => ctx as unknown as CanvasRenderingContext2D,
        getBoundingClientRect: () => ({ width: 100, height: 100 }) as DOMRect,
        setAttribute: () => {},
      },
      blackholeSimulation.resolveBlackholeConfig({ disableAnimation: true })
    );
    orphanCleanup?.();
  });

  it('mounts, renders, updates config, and cleans up registry cleanly', () => {
    const { canvas, root, ctx, attrs } = createMockCanvas(true);
    const cleanup = blackholeRuntime.mount(
      canvas,
      blackholeSimulation.resolveBlackholeConfig({ disableAnimation: true })
    );
    expect(typeof cleanup).toBe('function');
    expect(canvas.getContext).toHaveBeenCalledWith('2d');
    expect(ctx.setTransform).toHaveBeenCalledTimes(1);
    expect(attrs.get('width')).toBe('340');
    expect(attrs.get('height')).toBe('476');

    const inst = blackholeRuntime.getInstance(root);
    expect(inst).toBe(blackholeRuntime.getInstance(canvas));

    expect(canvas.closest).toHaveBeenCalledWith(
      '[data-blackhole-card-back="true"]'
    );
    const saveBefore = ctx.save.mock.calls.length;
    const restoreBefore = ctx.restore.mock.calls.length;
    const prevCalls = ctx.setTransform.mock.calls.length;
    inst?.renderFrame(2.5);
    expect(ctx.setTransform.mock.calls.length).toBe(prevCalls + 1);
    expect(ctx.save.mock.calls.length - saveBefore).toBe(8);
    expect(ctx.restore.mock.calls.length - restoreBefore).toBe(8);

    const starsBefore = ctx.quadraticCurveTo.mock.calls.length;
    blackholeRuntime.syncRoot(
      root,
      blackholeSimulation.resolveBlackholeConfig({
        size: 'nano',
        disableAnimation: true,
        seed: 421337,
      })
    );
    const starsAfterSize = ctx.quadraticCurveTo.mock.calls.length - starsBefore;
    const starsBeforeSeed = ctx.quadraticCurveTo.mock.calls.length;
    blackholeRuntime.syncRoot(
      root,
      blackholeSimulation.resolveBlackholeConfig({
        size: 'nano',
        disableAnimation: true,
        seed: 99,
      })
    );
    expect(ctx.quadraticCurveTo.mock.calls.length - starsBeforeSeed).toBe(
      starsAfterSize
    );
    expect(ctx.setTransform.mock.calls.length).toBe(prevCalls + 3);

    cleanup?.();
    expect(blackholeRuntime.getInstance(canvas)).toBeUndefined();
    expect(blackholeRuntime.getInstance(root)).toBeUndefined();
  });

  it('pauses rAF when hidden via IntersectionObserver and resizes via ResizeObserver', () => {
    const origRo = globalThis.ResizeObserver;
    const origIo = globalThis.IntersectionObserver;
    const origRaf = globalThis.requestAnimationFrame;
    const origCaf = globalThis.cancelAnimationFrame;
    const origDoc = globalThis.document;
    const cbs: {
      ro?: () => void;
      io?: (entries: Array<{ isIntersecting: boolean }>) => void;
      tick?: (ms: number) => void;
    } = {};
    const cancelSpy = vi.fn();
    const roDisconnect = vi.fn();
    const ioDisconnect = vi.fn();
    const rafSpy = vi.fn((cb: (ms: number) => void) => {
      cbs.tick = cb;
      return 42;
    });
    Reflect.set(globalThis, 'requestAnimationFrame', rafSpy);
    Reflect.set(globalThis, 'cancelAnimationFrame', cancelSpy);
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
      vi.spyOn(performance, 'now').mockReturnValue(1000);
      const renderSpy = vi.spyOn(blackholeRenderer, 'renderBlackholeFrame');
      const { canvas, ctx, root } = createMockCanvas(true);
      const cleanup = blackholeRuntime.mount(canvas);
      expect(rafSpy).toHaveBeenCalledTimes(1);
      const beforeTick = ctx.setTransform.mock.calls.length;
      Reflect.set(globalThis, 'document', { hidden: true });
      cbs.tick?.(1000);
      expect(ctx.setTransform.mock.calls.length).toBe(beforeTick);
      Reflect.set(globalThis, 'document', { hidden: false });
      cbs.tick?.(2500);
      expect(ctx.setTransform.mock.calls.length).toBe(beforeTick + 1);
      expect(renderSpy).toHaveBeenLastCalledWith(
        ctx,
        expect.objectContaining({ timeSec: 3.1 })
      );
      Reflect.set(globalThis, 'document', undefined);
      cbs.tick?.(3000);
      expect(ctx.setTransform.mock.calls.length).toBe(beforeTick + 2);
      blackholeRuntime.syncRoot(
        root,
        blackholeSimulation.resolveBlackholeConfig({})
      );
      blackholeRuntime.syncRoot(
        null,
        blackholeSimulation.resolveBlackholeConfig({})
      );
      cancelSpy.mockClear();
      cbs.io?.([{ isIntersecting: false }]);
      expect(cancelSpy).toHaveBeenCalledTimes(1);
      expect(cancelSpy).toHaveBeenCalledWith(42);
      cbs.io?.([{ isIntersecting: true }]);
      expect(rafSpy).toHaveBeenCalledTimes(6);
      const drawsBefore = ctx.setTransform.mock.calls.length;
      cbs.ro?.();
      expect(ctx.setTransform.mock.calls.length).toBe(drawsBefore + 1);
      cancelSpy.mockClear();
      cleanup?.();
      expect(cancelSpy).toHaveBeenCalledWith(42);
      expect(roDisconnect).toHaveBeenCalledTimes(1);
      expect(ioDisconnect).toHaveBeenCalledTimes(1);
    } finally {
      Reflect.set(globalThis, 'ResizeObserver', origRo);
      Reflect.set(globalThis, 'IntersectionObserver', origIo);
      Reflect.set(globalThis, 'requestAnimationFrame', origRaf);
      Reflect.set(globalThis, 'cancelAnimationFrame', origCaf);
      Reflect.set(globalThis, 'document', origDoc);
    }
  });

  it('rebuilds the particle field only when size or seed changes', () => {
    const createFieldSpy = vi.spyOn(
      blackholeSimulation,
      'createBlackholeField'
    );
    const { canvas, root } = createMockCanvas(true);
    const cleanup = blackholeRuntime.mount(
      canvas,
      blackholeSimulation.resolveBlackholeConfig({
        size: 'full',
        seed: 10,
        disableAnimation: true,
      })
    );
    expect(createFieldSpy).toHaveBeenCalledTimes(1);

    blackholeRuntime.syncRoot(
      root,
      blackholeSimulation.resolveBlackholeConfig({
        size: 'full',
        seed: 10,
        disableAnimation: true,
      })
    );
    expect(createFieldSpy).toHaveBeenCalledTimes(1);

    blackholeRuntime.syncRoot(
      root,
      blackholeSimulation.resolveBlackholeConfig({
        size: 'nano',
        seed: 10,
        disableAnimation: true,
      })
    );
    expect(createFieldSpy).toHaveBeenCalledTimes(2);

    blackholeRuntime.syncRoot(
      root,
      blackholeSimulation.resolveBlackholeConfig({
        size: 'nano',
        seed: 20,
        disableAnimation: true,
      })
    );
    expect(createFieldSpy).toHaveBeenCalledTimes(3);
    cleanup?.();
  });
});
