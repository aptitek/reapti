import { renderToStaticMarkup } from 'react-dom/server';
import { Box } from 'styled-system/jsx';
import { blackholeCardBack } from 'styled-system/recipes';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { BlackholeCardBack } from '../../src/components/atoms/blackhole-card-back.tsx';
import { blackholeRuntime } from '../../src/lib/graphics/blackhole-runtime.ts';

afterEach(() => {
  vi.restoreAllMocks();
});

describe('BlackholeCardBack Atom', () => {
  it('renders default full card back with canvas, filigree, holo, and accessible label', () => {
    const html = renderToStaticMarkup(<BlackholeCardBack />);
    expect(html).toContain('role="region"');
    expect(html).toContain('aria-label="Black hole playing card back"');
    expect(html).toContain('data-blackhole-card-back="true"');
    expect(html).toContain('data-size="full"');
    expect(html).toContain('data-finish="cosmic"');
    expect(html).toContain('data-animated="true"');
    expect(html).toContain('data-testid="blackhole-card-back"');
    expect(html).toContain('data-testid="blackhole-card-back-canvas"');
    expect(html).toContain('data-testid="blackhole-card-back-filigree"');
    expect(html).toContain('data-testid="blackhole-card-back-holo"');
    expect(html).not.toContain('data-testid="blackhole-card-back-brand"');
    const el = BlackholeCardBack({ size: 'nano', disableAnimation: true });
    el.props.ref?.(null);
  });

  it('supports French locale, custom brand slot, clean finish, and size variants', () => {
    const html = renderToStaticMarkup(
      <BlackholeCardBack
        size="medium"
        locale="fr"
        finish="clean"
        disableAnimation={true}
        id="bh-back-1"
        className="custom-back"
        dataTestId="deck-back"
      >
        <Box data-testid="brand-mark" />
      </BlackholeCardBack>
    );
    expect(html).toContain('id="bh-back-1"');
    expect(html).toContain('aria-label="Verso de carte trou noir"');
    expect(html).toContain('data-size="medium"');
    expect(html).toContain('data-finish="clean"');
    expect(html).toContain('data-animated="false"');
    expect(html).toContain('custom-back');
    expect(html).toContain('data-testid="deck-back-brand"');
    expect(html).toContain('data-testid="brand-mark"');
    expect(html).not.toContain('data-testid="deck-back-filigree"');
    expect(html).not.toContain('data-testid="deck-back-holo"');
  });

  it('uses custom ariaLabel when provided and omits brand slot for null children', () => {
    const html = renderToStaticMarkup(
      <BlackholeCardBack size="nano" ariaLabel="Custom cosmic back">
        {null}
      </BlackholeCardBack>
    );
    expect(html).toContain('aria-label="Custom cosmic back"');
    expect(html).toContain('data-size="nano"');
    expect(html).toContain(blackholeCardBack({ size: 'nano' }).root);
    expect(html).not.toContain('data-testid="blackhole-card-back-brand"');
    const syncSpy = vi.spyOn(blackholeRuntime, 'syncRoot');
    const el = BlackholeCardBack({ size: 'nano', disableAnimation: true });
    el.props.ref?.(null);
    expect(syncSpy).toHaveBeenCalledWith(null, {
      size: 'nano',
      disableAnimation: true,
      seed: 421337,
    });
  });
});
