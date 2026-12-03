import { describe, expect, it, vi } from 'vitest';
import { canvasGraphics } from '../../../../src/lib/graphics/canvas-lifecycle.ts';

describe('canvasGraphics', () => {
  it('reads DPR with max cap and measures canvas metrics', () => {
    const origWin = Reflect.get(globalThis, 'window');
    expect(canvasGraphics.readDpr()).toBe(1);

    Reflect.set(globalThis, 'window', { devicePixelRatio: 3 });
    expect(canvasGraphics.readDpr(2)).toBe(2);
    expect(canvasGraphics.readDpr(4)).toBe(3);

    const metrics = canvasGraphics.measureCanvas({
      getBoundingClientRect: () => ({ width: 100.4, height: 50.2 }) as DOMRect,
    });
    expect(metrics).toEqual({
      cssWidth: 100,
      cssHeight: 50,
      dpr: 2,
      pixelWidth: 200,
      pixelHeight: 100,
    });

    Reflect.set(globalThis, 'window', { devicePixelRatio: 0 });
    expect(canvasGraphics.readDpr()).toBe(1);
    Reflect.set(globalThis, 'window', origWin);
  });

  it('syncs canvas width/height attributes and manages WebGL context helpers', () => {
    const setAttribute = vi.fn();
    canvasGraphics.syncCanvasAttrs({ setAttribute }, 320, 180);
    expect(setAttribute).toHaveBeenCalledWith('width', '320');
    expect(setAttribute).toHaveBeenCalledWith('height', '180');

    const fakeGl = {
      ARRAY_BUFFER: 34962,
      STATIC_DRAW: 35044,
      FLOAT: 5126,
      createBuffer: vi.fn(() => ({ id: 'buf' })),
      bindBuffer: vi.fn(),
      bufferData: vi.fn(),
      getAttribLocation: vi.fn((_p: unknown, name: string) =>
        name === 'a_pos' ? 0 : -1
      ),
      enableVertexAttribArray: vi.fn(),
      vertexAttribPointer: vi.fn(),
      getExtension: vi.fn(() => ({ loseContext: vi.fn() })),
    } as unknown as WebGLRenderingContext;

    const getCtxFake = vi.fn(() => fakeGl);
    expect(
      canvasGraphics.openWebGlContext({
        getContext: getCtxFake as unknown as HTMLCanvasElement['getContext'],
      })
    ).toBe(fakeGl);
    expect(getCtxFake).toHaveBeenCalledWith('webgl', {
      alpha: true,
      antialias: true,
    });
    expect(
      canvasGraphics.openWebGlContext({
        getContext: (() => null) as unknown as HTMLCanvasElement['getContext'],
      })
    ).toBeNull();

    const data = new Float32Array([0, 1]);
    expect(canvasGraphics.uploadStaticFloatBuffer(fakeGl, data)).toEqual({
      id: 'buf',
    });
    expect(fakeGl.bindBuffer).toHaveBeenCalledWith(34962, { id: 'buf' });
    expect(fakeGl.bufferData).toHaveBeenCalledWith(34962, data, 35044);

    const nullBindBuffer = vi.fn();
    const nullBufferData = vi.fn();
    const nullGl = {
      ...fakeGl,
      createBuffer: vi.fn(() => null),
      bindBuffer: nullBindBuffer,
      bufferData: nullBufferData,
    } as unknown as WebGLRenderingContext;
    expect(canvasGraphics.uploadStaticFloatBuffer(nullGl, data)).toBeNull();
    expect(nullBindBuffer).not.toHaveBeenCalled();
    expect(nullBufferData).not.toHaveBeenCalled();

    const prog = {} as WebGLProgram;
    expect(
      canvasGraphics.bindFloatAttrib(fakeGl, prog, {
        name: 'a_pos',
        size: 2,
        stride: 16,
        offset: 8,
      })
    ).toBe(true);
    expect(fakeGl.enableVertexAttribArray).toHaveBeenCalledWith(0);
    expect(fakeGl.vertexAttribPointer).toHaveBeenCalledWith(
      0,
      2,
      5126,
      false,
      16,
      8
    );
    expect(
      canvasGraphics.bindFloatAttrib(fakeGl, prog, { name: 'a_pos', size: 2 })
    ).toBe(true);
    expect(fakeGl.vertexAttribPointer).toHaveBeenLastCalledWith(
      0,
      2,
      5126,
      false,
      0,
      0
    );
    expect(
      canvasGraphics.bindFloatAttrib(fakeGl, prog, { name: 'missing', size: 2 })
    ).toBe(false);

    canvasGraphics.loseWebGlContext(null);
    const loseContextSpy = vi.fn();
    const loseGl = {
      ...fakeGl,
      getExtension: vi.fn(() => ({ loseContext: loseContextSpy })),
    } as unknown as WebGLRenderingContext;
    canvasGraphics.loseWebGlContext(loseGl);
    expect(loseGl.getExtension).toHaveBeenCalledWith('WEBGL_lose_context');
    expect(loseContextSpy).toHaveBeenCalledTimes(1);

    const noExtGl = {
      ...fakeGl,
      getExtension: vi.fn(() => null),
    } as unknown as WebGLRenderingContext;
    expect(() => canvasGraphics.loseWebGlContext(noExtGl)).not.toThrow();

    const fillSpy = vi.fn();
    canvasGraphics.fillPath({
      fill: fillSpy,
    } as unknown as CanvasRenderingContext2D);
    expect(fillSpy).toHaveBeenCalledTimes(1);
    expect(fillSpy).toHaveBeenCalledWith();
    expect(() =>
      canvasGraphics.fillPath({} as unknown as CanvasRenderingContext2D)
    ).not.toThrow();
  });

  it('binds context receiver when invoking fillPath and skips non-callable fill', () => {
    let seenTag = '';
    const ctx = {
      tag: '2d-ctx',
      fill(this: { readonly tag: string }) {
        seenTag = this.tag;
      },
    } as unknown as CanvasRenderingContext2D;
    canvasGraphics.fillPath(ctx);
    expect(seenTag).toBe('2d-ctx');
    expect(() =>
      canvasGraphics.fillPath({
        fill: 'not-a-function',
      } as unknown as CanvasRenderingContext2D)
    ).not.toThrow();
  });
});
