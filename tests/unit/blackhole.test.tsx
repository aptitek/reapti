import { renderToStaticMarkup } from 'react-dom/server';
import { Box } from 'styled-system/jsx';
import { blackhole } from 'styled-system/recipes';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { BlackHole } from '../../src/components/atoms/blackhole.tsx';
import { blackholeRuntime } from '../../src/lib/graphics/blackhole-runtime.ts';

afterEach(() => {
  vi.restoreAllMocks();
});

describe('BlackHole Atom', () => {
  it('renders generic black hole with canvas and accessible label', () => {
    const html = renderToStaticMarkup(<BlackHole />);
    expect(html).toContain('role="region"');
    expect(html).toContain('aria-label="Black hole"');
    expect(html).toContain('data-blackhole="true"');
    expect(html).toContain('data-animated="true"');
    expect(html).toContain('data-testid="blackhole"');
    expect(html).toContain('data-testid="blackhole-canvas"');
    expect(html).toContain(blackhole().root);
    expect(html).not.toContain('data-testid="blackhole-content"');
    const el = BlackHole({ disableAnimation: true });
    el.props.ref?.(null);
  });

  it('supports French locale, custom content slot, and disabled animation', () => {
    const html = renderToStaticMarkup(
      <BlackHole
        locale="fr"
        disableAnimation={true}
        id="bh-1"
        className="custom-bh"
        dataTestId="cosmic-bh"
      >
        <Box data-testid="bh-mark" />
      </BlackHole>
    );
    expect(html).toContain('id="bh-1"');
    expect(html).toContain('aria-label="Trou noir"');
    expect(html).toContain('data-animated="false"');
    expect(html).toContain('custom-bh');
    expect(html).toContain('data-testid="cosmic-bh-content"');
    expect(html).toContain('data-testid="bh-mark"');
  });

  it('uses custom ariaLabel when provided and omits content slot for null children', () => {
    const html = renderToStaticMarkup(
      <BlackHole ariaLabel="Custom event horizon">{null}</BlackHole>
    );
    expect(html).toContain('aria-label="Custom event horizon"');
    expect(html).not.toContain('data-testid="blackhole-content"');
    const syncSpy = vi.spyOn(blackholeRuntime, 'syncRoot');
    const el = BlackHole({ disableAnimation: true, seed: 99 });
    el.props.ref?.(null);
    expect(syncSpy).toHaveBeenCalledWith(null, {
      disableAnimation: true,
      seed: 99,
    });
  });
});
