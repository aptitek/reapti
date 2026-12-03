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

    expect(
      canvasGraphics.openWebGlContext({
        getContext: (() =>
          fakeGl) as unknown as HTMLCanvasElement['getContext'],
      })
    ).toBe(fakeGl);
    expect(
      canvasGraphics.openWebGlContext({
        getContext: (() => null) as unknown as HTMLCanvasElement['getContext'],
      })
    ).toBeNull();

    const data = new Float32Array([0, 1]);
    expect(canvasGraphics.uploadStaticFloatBuffer(fakeGl, data)).toEqual({
      id: 'buf',
    });
    expect(fakeGl.bufferData).toHaveBeenCalledWith(34962, data, 35044);

    const nullGl = {
      ...fakeGl,
      createBuffer: vi.fn(() => null),
    } as unknown as WebGLRenderingContext;
    expect(canvasGraphics.uploadStaticFloatBuffer(nullGl, data)).toBeNull();

    const prog = {} as WebGLProgram;
    expect(
      canvasGraphics.bindFloatAttrib(fakeGl, prog, {
        name: 'a_pos',
        size: 2,
        stride: 16,
        offset: 8,
      })
    ).toBe(true);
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
    canvasGraphics.loseWebGlContext(fakeGl);
    expect(fakeGl.getExtension).toHaveBeenCalledWith('WEBGL_lose_context');
  });
});
