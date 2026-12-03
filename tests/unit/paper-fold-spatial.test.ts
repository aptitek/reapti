import { describe, expect, it, vi } from 'vitest';
import {
  getPaperFoldMeshController,
  mountPaperFoldMeshCanvas,
} from '../../src/theme/paper-fold-mesh.ts';
import {
  type PaperFoldHost,
  paperFoldSpatial,
} from '../../src/theme/paper-fold-spatial.ts';
import { createMockWebGlHarness } from './webgl-mock-harness.ts';

describe('PaperFold Spatial & Canvas Attribute Helpers', () => {
  it('resolves even panel counts and canvas attributes with defaults and overrides', () => {
    expect(paperFoldSpatial.resolvePanelCount()).toBe(4);
    expect(paperFoldSpatial.resolvePanelCount(undefined, 3)).toBe(6);
    expect(paperFoldSpatial.resolvePanelCount(5, undefined)).toBe(6);

    const defaults = paperFoldSpatial.resolveCanvasAttrs(
      { isFolded: false, count: 4 },
      {}
    );
    expect(defaults).toEqual({
      key: 'mesh-4-64',
      folded: 'false',
      folds: '2',
      depth: '0.42',
      radius: '0.05',
      segments: '64',
    });

    const custom = paperFoldSpatial.resolveCanvasAttrs(
      { isFolded: true, count: 6 },
      { depth: 0.4, radius: 0.08, segments: 32 }
    );
    expect(custom).toEqual({
      key: 'mesh-6-32',
      folded: 'true',
      folds: '3',
      depth: '0.4',
      radius: '0.08',
      segments: '32',
    });
  });

  it('synchronizes controlled syncRoot and uncontrolled handleToggle with active mesh controller', () => {
    const prevRaf = Reflect.get(globalThis, 'requestAnimationFrame');
    const prevCaf = Reflect.get(globalThis, 'cancelAnimationFrame');
    const frames: FrameRequestCallback[] = [];
    Reflect.set(
      globalThis,
      'requestAnimationFrame',
      (cb: FrameRequestCallback) => {
        frames.push(cb);
        return frames.length;
      }
    );
    Reflect.set(globalThis, 'cancelAnimationFrame', vi.fn());

    try {
      const attrs = new Map<string, string>([['data-folded', 'false']]);
      const rootHost: PaperFoldHost = {
        style: { setProperty: vi.fn() },
        getAttribute: (k) => attrs.get(k) ?? null,
        setAttribute: (k, v) => {
          attrs.set(k, v);
        },
      };
      const harness = createMockWebGlHarness();
      const cleanup = mountPaperFoldMeshCanvas({
        closest: () => rootHost as unknown as Element,
        getContext: () => harness.gl,
      });

      paperFoldSpatial.syncRoot(rootHost, 4, {});
      expect(frames).toHaveLength(0);

      paperFoldSpatial.syncRoot(rootHost, 4, { isFolded: true });
      expect(frames).toHaveLength(1);
      frames[0]?.(performance.now() + 600);
      expect(getPaperFoldMeshController(rootHost)?.getProgress()).toBe(1);
      paperFoldSpatial.syncRoot(rootHost, 3, {});
      expect(frames).toHaveLength(1);

      attrs.set('data-folded', 'true');
      const onToggle = vi.fn();
      expect(
        paperFoldSpatial.handleToggle(
          { defaultFolded: true, onToggle },
          rootHost
        )
      ).toBe(false);
      expect(attrs.get('data-folded')).toBe('false');
      expect(attrs.get('aria-expanded')).toBe('true');
      expect(onToggle).toHaveBeenLastCalledWith(false);
      expect(frames).toHaveLength(2);
      frames[1]?.(performance.now() + 600);
      expect(getPaperFoldMeshController(rootHost)?.getProgress()).toBe(0);

      expect(
        paperFoldSpatial.handleToggle({ isFolded: false, onToggle }, rootHost)
      ).toBe(true);
      expect(attrs.get('data-folded')).toBe('false');
      expect(attrs.get('aria-expanded')).toBe('true');
      expect(onToggle).toHaveBeenLastCalledWith(true);

      cleanup?.();
    } finally {
      Reflect.set(globalThis, 'requestAnimationFrame', prevRaf);
      Reflect.set(globalThis, 'cancelAnimationFrame', prevCaf);
    }
  });
});
