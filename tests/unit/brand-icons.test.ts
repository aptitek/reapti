import { describe, expect, it, vi } from 'vitest';
import {
  dockerIcon,
  githubIcon,
  pythonIcon,
} from '../../src/theme/brand-icon-paths.ts';
import {
  brandIconRuntime,
  registerBrandIcon,
  type IconHost,
} from '../../src/theme/brand-icons.ts';

function createFakeIconHost() {
  const vars = new Map<string, string>();
  const attrs = new Map<string, string>();
  const inserted: Array<readonly [InsertPosition, string]> = [];
  const replaceChildren = vi.fn();
  const host: IconHost = {
    getAttribute: (name) => attrs.get(name) ?? null,
    setAttribute: (name, value) => void attrs.set(name, value),
    replaceChildren,
    insertAdjacentHTML: (pos, html) => void inserted.push([pos, html]),
    style: { setProperty: (name, value) => void vars.set(name, value) },
  };
  return { host, vars, attrs, inserted, replaceChildren };
}

describe('Material Design Parameterized Brand Icons (@mdi/js)', () => {
  it('resolves direct path props and opt-in registered brand icons without eager bundling', () => {
    expect(brandIconRuntime.resolveBrandPath()).toBeUndefined();
    expect(brandIconRuntime.resolveBrandPath('unregistered')).toBeUndefined();
    expect(brandIconRuntime.resolveIconPath({ path: dockerIcon })).toBe(
      dockerIcon
    );

    registerBrandIcon('docker', dockerIcon);
    expect(brandIconRuntime.resolveBrandPath('docker')).toBe(dockerIcon);
    expect(brandIconRuntime.resolveIconPath({ name: 'docker' })).toBe(
      dockerIcon
    );
  });

  it('clamps opticalSize to MD3 [20, 48] bounds and computes weight/grade stroke widths', () => {
    expect(brandIconRuntime.clampOpticalSize()).toBe(24);
    expect(brandIconRuntime.clampOpticalSize(12)).toBe(20);
    expect(brandIconRuntime.clampOpticalSize(64)).toBe(48);
    expect(brandIconRuntime.clampOpticalSize(32.4)).toBe(32);

    expect(brandIconRuntime.computeStrokeWidth(100, 'low')).toBe(0.6);
    expect(brandIconRuntime.computeStrokeWidth(400, 'medium')).toBe(1.4);
    expect(brandIconRuntime.computeStrokeWidth(700, 'high')).toBe(2.4);
  });

  it('builds parameterized outlined and filled SVG markup for variant, weight, and grade', () => {
    const defaultOutlined = brandIconRuntime.buildBrandSvg(
      { path: dockerIcon },
      dockerIcon
    );
    expect(defaultOutlined).toContain(`<path d="${dockerIcon}" fill="none"`);
    expect(defaultOutlined).toContain('stroke-width="1.4"');
    expect(defaultOutlined).toContain('stroke-linecap="butt"');
    expect(defaultOutlined).toContain('stroke-linejoin="miter"');

    const outlined = brandIconRuntime.buildBrandSvg(
      { path: dockerIcon, variant: 'rounded', weight: 600, grade: 'high' },
      dockerIcon
    );
    expect(outlined).toContain('viewBox="0 0 24 24"');
    expect(outlined).toContain(`d="${dockerIcon}"`);
    expect(outlined).toContain('fill="none"');
    expect(outlined).toContain('stroke="currentColor"');
    expect(outlined).toContain('stroke-width="2.15"');
    expect(outlined).toContain('stroke-linecap="round"');
    expect(outlined).toContain('stroke-linejoin="round"');

    const filledDefault = brandIconRuntime.buildBrandSvg(
      { path: pythonIcon, filled: true, variant: 'sharp' },
      pythonIcon
    );
    expect(filledDefault).toContain('fill="currentColor"');
    expect(filledDefault).toContain('stroke="none"');
    expect(filledDefault).toContain('stroke-width="0"');
    expect(filledDefault).toContain('stroke-linecap="square"');

    const filledLight = brandIconRuntime.buildBrandSvg(
      { path: pythonIcon, filled: true, weight: 100, grade: 'low' },
      pythonIcon
    );
    expect(filledLight).toContain('stroke="none"');
    expect(filledLight).toContain('stroke-width="0"');

    const filledBold = brandIconRuntime.buildBrandSvg(
      { path: githubIcon, filled: true, weight: 700, grade: 'high' },
      githubIcon
    );
    expect(filledBold).toContain('fill="currentColor"');
    expect(filledBold).toContain('stroke="currentColor"');
    expect(filledBold).toContain('stroke-width="0.75"');
  });

  it('syncs host CSS size variable and SVG markup idempotently without re-mounting identical output', () => {
    const { host, vars, inserted, replaceChildren } = createFakeIconHost();

    brandIconRuntime.syncBrandIconHost(null, { path: dockerIcon });
    brandIconRuntime.syncBrandIconHost({}, { path: dockerIcon });
    brandIconRuntime.syncBrandIconHost(host, { name: 'home' });
    expect(inserted).toHaveLength(0);

    brandIconRuntime.syncBrandIconHost(host, {
      path: dockerIcon,
      opticalSize: 36,
    });
    expect(vars.get('--reapti-icon-size')).toBe('36px');
    expect(replaceChildren).toHaveBeenCalledTimes(1);
    expect(inserted).toHaveLength(1);
    expect(inserted[0]?.[0]).toBe('afterbegin');
    expect(inserted[0]?.[1]).toContain(dockerIcon);

    brandIconRuntime.syncBrandIconHost(host, {
      path: dockerIcon,
      opticalSize: 36,
    });
    expect(replaceChildren).toHaveBeenCalledTimes(1);
    expect(inserted).toHaveLength(1);

    brandIconRuntime.syncBrandIconHost(host, {
      path: dockerIcon,
      filled: true,
      opticalSize: 40,
    });
    expect(vars.get('--reapti-icon-size')).toBe('40px');
    expect(replaceChildren).toHaveBeenCalledTimes(2);
    expect(inserted).toHaveLength(2);
  });
});
