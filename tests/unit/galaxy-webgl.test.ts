import { describe, expect, it, vi } from 'vitest';
import {
  DEFAULT_GALAXY_PALETTE,
  GALAXY_SHADERS,
  galaxyShaders,
  type GalaxyCanvasHost,
} from '../../src/theme/galaxy-shaders.ts';
import { galaxyWebgl } from '../../src/theme/galaxy-webgl.ts';
import { createMockWebGlHarness } from './webgl-mock-harness.ts';

const BASE_CFG = galaxyShaders.resolveGalaxyConfig({});

describe('Galaxy WebGL Renderer', () => {
  it('returns null safely when context acquisition, shader compilation, or linking fails', () => {
    expect(
      galaxyWebgl.createGalaxyRenderer({ canvas: {}, config: BASE_CFG })
    ).toBeNull();
    expect(
      galaxyWebgl.createGalaxyRenderer({
        canvas: { getContext: () => null },
        config: BASE_CFG,
      })
    ).toBeNull();

    const shNull = createMockWebGlHarness({ shaderNull: true });
    expect(
      galaxyWebgl.createGalaxyRenderer({
        canvas: { getContext: () => shNull.gl },
        config: BASE_CFG,
      })
    ).toBeNull();

    const vsFail = createMockWebGlHarness({ failVertexCompile: true });
    expect(
      galaxyWebgl.createGalaxyRenderer({
        canvas: { getContext: () => vsFail.gl },
        config: BASE_CFG,
      })
    ).toBeNull();
    expect(vsFail.deletedShaders).toHaveLength(1);

    const fsFail = createMockWebGlHarness({ failFragmentCompile: true });
    expect(
      galaxyWebgl.createGalaxyRenderer({
        canvas: { getContext: () => fsFail.gl },
        config: BASE_CFG,
      })
    ).toBeNull();
    expect(fsFail.deletedShaders).toHaveLength(1);

    const progNull = createMockWebGlHarness({ programNull: true });
    expect(
      galaxyWebgl.createGalaxyRenderer({
        canvas: { getContext: () => progNull.gl },
        config: BASE_CFG,
      })
    ).toBeNull();

    const linkFail = createMockWebGlHarness({ failLink: true });
    expect(
      galaxyWebgl.createGalaxyRenderer({
        canvas: { getContext: () => linkFail.gl },
        config: BASE_CFG,
      })
    ).toBeNull();
    expect(linkFail.deletedPrograms).toHaveLength(1);
  });

  it('uploads fullscreen quad, motion/effect/Kelvin uniforms, resizes, and releases context', () => {
    const attrs = new Map<string, string>();
    const harness = createMockWebGlHarness();
    const getCtx = vi.fn(() => harness.gl);
    const canvas: GalaxyCanvasHost = {
      clientWidth: 800,
      clientHeight: 400,
      setAttribute: (k, v) => void attrs.set(k, v),
      getContext: getCtx,
    };

    const useProgramSpy = vi.spyOn(harness.gl, 'useProgram');
    const clearColorSpy = vi.spyOn(harness.gl, 'clearColor');
    const renderer = galaxyWebgl.createGalaxyRenderer({
      canvas,
      config: BASE_CFG,
    });
    expect(renderer).not.toBeNull();
    if (!renderer) return;
    expect(useProgramSpy).toHaveBeenCalledTimes(1);

    expect(getCtx).toHaveBeenCalledWith('webgl', {
      alpha: true,
      premultipliedAlpha: true,
      depth: false,
      stencil: false,
      antialias: false,
      powerPreference: 'low-power',
    });
    expect([...harness.shaderSources.values()]).toEqual([
      GALAXY_SHADERS.vertex,
      GALAXY_SHADERS.fragment,
    ]);
    expect(harness.bufferUploads).toEqual([
      [0x8892, 6, 0x88e4, { id: 'buf-1' }],
    ]);
    expect(attrs.get('width')).toBe('480');
    expect(attrs.get('height')).toBe('240');
    expect(renderer.getPointer()).toEqual({ x: 0.5, y: 0.5, active: 0 });

    renderer.setPointer({ x: 0.25, y: 0.75, active: 0.9 });
    expect(renderer.getPointer()).toEqual({ x: 0.25, y: 0.75, active: 0.9 });

    renderer.render(10);
    expect(useProgramSpy).toHaveBeenCalledTimes(1);

    const stats = harness.getStats();
    expect(stats.viewportRect).toEqual([0, 0, 480, 240]);
    expect(stats.enabledAttribs).toEqual([0]);
    expect(harness.attribPointers).toEqual([[0, 2, 0x1406, false, 0, 0]]);
    expect(stats.drawCalls).toBe(1);
    expect(stats.lastDrawCount).toBe(3);

    const frameA = harness.uniforms.get('uFrameA') as readonly number[];
    expect(frameA[0]).toBe(10);
    expect(frameA[1]).toBeCloseTo(0.5, 6);
    expect(frameA[2]).toBeCloseTo(0.048 * 0.35, 6);
    expect(frameA[3]).toBe(0.3);

    const frameB = harness.uniforms.get('uFrameB') as readonly number[];
    expect(frameB[0]).toBeCloseTo(-0.09, 6);
    expect(frameB[1]).toBe(0);
    expect(frameB[2]).toBe(0);
    expect(frameB[3]).toBe(4);

    expect(harness.uniforms.get('uFocalScale')).toEqual([2, 1]);
    expect(harness.uniforms.get('uFocalOff')).toEqual([1, 0.5]);
    expect(harness.uniforms.get('uRepCenter')).toEqual([-0.5, 0.25]);
    expect(harness.uniforms.get('uPanOff')).toEqual([0, 0]);
    expect(harness.uniforms.get('uBgColor')).toEqual(DEFAULT_GALAXY_PALETTE.bg);
    expect(harness.uniforms.get('uStarWhite')).toEqual(
      DEFAULT_GALAXY_PALETTE.starWhite
    );
    expect(harness.uniforms.get('uStarRed')).not.toBeUndefined();
    expect(harness.uniforms.get('uStarYellow')).not.toBeUndefined();
    expect(harness.uniforms.get('uStarBlue')).not.toBeUndefined();
    expect(harness.uniforms.get('uLayerScale')).toHaveLength(4);
    expect(harness.uniforms.get('uLayerFade')).toHaveLength(4);
    expect(harness.uniforms.get('uRot')).toHaveLength(4);
    expect(harness.getStats().clearMask).toBe(0);

    renderer.resize(0, 300);
    renderer.resize(300, 0);
    expect(attrs.get('width')).toBe('480');
    renderer.resize(600, 200);
    expect(attrs.get('width')).toBe('360');
    expect(attrs.get('height')).toBe('120');

    const nextCfg = galaxyShaders.resolveGalaxyConfig({
      mouseRepulsion: false,
      repulsionMode: 'attract',
      transparent: true,
      speed: 2,
      spikeCount: 6,
      spikeAngle: 45,
      autoCenterRepulsion: 1.5,
      hueShift: 60,
      rotation: [0, 0],
    });
    const nextPal = {
      ...DEFAULT_GALAXY_PALETTE,
      bg: [0.992, 0.965, 0.89] as const,
    };
    renderer.setConfig(nextCfg);
    renderer.setPalette(nextPal);
    renderer.render(2);
    expect(clearColorSpy).toHaveBeenCalledWith(0, 0, 0, 0);
    expect(harness.getStats().clearMask).toBe(0x4000);
    expect(harness.uniforms.get('uFocalScale')).toEqual([3, 1]);
    expect((harness.uniforms.get('uFrameA') as readonly number[])[0]).toBe(4);
    const nextB = harness.uniforms.get('uFrameB') as readonly number[];
    expect(nextB[0]).toBeCloseTo(0.075, 6);
    expect(nextB[1]).toBe(1);
    expect(nextB[2]).toBe(1);
    expect(nextB[3]).toBe(6);
    const spCfg = harness.uniforms.get('uSpCfg') as readonly number[];
    expect(spCfg[0]).toBeCloseTo(Math.cos(Math.PI / 4), 6);
    expect(spCfg[1]).toBeCloseTo(Math.sin(Math.PI / 4), 6);
    expect(spCfg[2]).toBeCloseTo((Math.PI * 2) / 6, 6);
    expect(spCfg[3]).toBeCloseTo(0.5 * ((Math.PI * 2) / 6), 6);
    expect(harness.uniforms.get('uBgColor')).toEqual([0.992, 0.965, 0.89]);

    const panCfg = galaxyShaders.resolveGalaxyConfig({
      mouseRepulsion: false,
      autoCenterRepulsion: 0,
    });
    renderer.setConfig(panCfg);
    renderer.render(3);
    const pan = harness.uniforms.get('uPanOff') as readonly number[];
    expect(pan[0]).toBeCloseTo(-0.0225, 6);
    expect(pan[1]).toBeCloseTo(0.0225, 6);

    renderer.destroy();
    expect(harness.getStats().lostContextCount).toBe(1);
  });

  it('tolerates missing position attribute, missing setAttribute, and absent loseContext extension', () => {
    const harness = createMockWebGlHarness({
      missingPosAttrib: true,
      noLoseContextExt: true,
    });
    const customPal = {
      ...DEFAULT_GALAXY_PALETTE,
      surface: [0.5, 0.5, 0.5] as const,
    };
    const renderer = galaxyWebgl.createGalaxyRenderer({
      canvas: {
        clientWidth: 320,
        clientHeight: 160,
        getContext: () => harness.gl,
      },
      config: BASE_CFG,
      palette: customPal,
    });
    expect(renderer).not.toBeNull();
    if (!renderer) return;

    renderer.resize(400, 200);
    renderer.render(1);
    expect(harness.getStats().enabledAttribs).toEqual([]);
    expect(harness.uniforms.get('uSurfaceColor')).toEqual([0.5, 0.5, 0.5]);
    renderer.destroy();
    expect(harness.getStats().lostContextCount).toBe(0);
    expect(typeof galaxyWebgl.createGalaxyRenderer).toBe('function');
  });
});
