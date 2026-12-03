import { renderToStaticMarkup } from 'react-dom/server';
import { Box } from 'styled-system/jsx';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ConfettiButton } from '../../src/components/molecules/confetti-button.tsx';
import {
  confettiRuntime,
  type ConfettiButtonClickEvent,
} from '../../src/theme/confetti-runtime.ts';

afterEach(() => {
  vi.restoreAllMocks();
});

describe('ConfettiButton Molecule', () => {
  it('renders localized M3eButton with optional icon and custom attributes', () => {
    const defaultHtml = renderToStaticMarkup(<ConfettiButton />);
    expect(defaultHtml).toContain('class="confetti_button"');
    expect(
      (ConfettiButton({}).props as { readonly variant: string }).variant
    ).toBe('filled');
    expect(defaultHtml).toContain('aria-label="Launch confetti celebration"');
    expect(defaultHtml).toContain('data-testid="confetti-button"');
    expect(defaultHtml).toContain('data-disabled="false"');
    expect(defaultHtml).toContain('Launch confetti celebration');
    expect(defaultHtml).not.toContain('confetti-button-icon');

    const customHtml = renderToStaticMarkup(
      <ConfettiButton
        id="party-btn"
        variant="tonal"
        size="large"
        className="hero_btn"
        icon="celebration"
        locale="fr"
        dataTestId="party-trigger"
      >
        <Box data-testid="btn-label" />
      </ConfettiButton>
    );
    expect(customHtml).toContain('id="party-btn"');
    expect(
      (
        ConfettiButton({ variant: 'tonal' }).props as {
          readonly variant: string;
        }
      ).variant
    ).toBe('tonal');
    expect(customHtml).toContain('class="confetti_button hero_btn"');
    expect(customHtml).toContain('aria-label="Lancer une pluie de confettis"');
    expect(customHtml).toContain('data-testid="party-trigger"');
    expect(customHtml).toContain('data-testid="confetti-button-icon"');
    expect(customHtml).toContain('<m3e-icon');
    expect(customHtml).toContain('data-testid="btn-label"');

    const nodeIconHtml = renderToStaticMarkup(
      <ConfettiButton
        ariaLabel="Fire stars"
        icon={<Box data-testid="custom-icon" />}
      />
    );
    expect(nodeIconHtml).toContain('aria-label="Fire stars"');
    expect(nodeIconHtml).toContain('data-testid="custom-icon"');
  });

  it('launches confetti from button bounding box on click and respects disabled state', () => {
    const fireSpy = vi
      .spyOn(confettiRuntime, 'fireOverlay')
      .mockReturnValue(null);
    const originSpy = vi
      .spyOn(confettiRuntime, 'computeButtonOrigin')
      .mockReturnValue({ x: 0.4, y: 0.6 });
    const clicked: ConfettiButtonClickEvent[] = [];

    const el = ConfettiButton({
      options: { particleCount: 40 },
      globalOptions: { resize: true },
      onClick: (ev) => clicked.push(ev),
    });
    const pressEvent: ConfettiButtonClickEvent = { currentTarget: null };
    (
      el.props as { readonly onClick: (ev: ConfettiButtonClickEvent) => void }
    ).onClick(pressEvent);

    expect(originSpy).toHaveBeenCalledWith(pressEvent);
    expect(fireSpy).toHaveBeenCalledWith(
      { particleCount: 40, origin: { x: 0.4, y: 0.6 } },
      { resize: true }
    );
    expect(clicked).toEqual([pressEvent]);

    // Explicit origin in options takes precedence over button origin
    const explicitEl = ConfettiButton({
      options: { particleCount: 20, origin: { x: 0.1, y: 0.9 } },
    });
    (
      explicitEl.props as {
        readonly onClick: (ev: ConfettiButtonClickEvent) => void;
      }
    ).onClick(pressEvent);
    expect(fireSpy).toHaveBeenLastCalledWith(
      { particleCount: 20, origin: { x: 0.1, y: 0.9 } },
      undefined
    );

    // Undefined options still fires with computed origin
    const bareEl = ConfettiButton({});
    (
      bareEl.props as {
        readonly onClick: (ev: ConfettiButtonClickEvent) => void;
      }
    ).onClick(pressEvent);
    expect(fireSpy).toHaveBeenLastCalledWith(
      { origin: { x: 0.4, y: 0.6 } },
      undefined
    );

    // Disabled button does not fire or invoke onClick
    fireSpy.mockClear();
    const disabledEl = ConfettiButton({
      disabled: true,
      onClick: (ev) => clicked.push(ev),
    });
    (
      disabledEl.props as {
        readonly onClick: (ev: ConfettiButtonClickEvent) => void;
      }
    ).onClick(pressEvent);
    expect(fireSpy).not.toHaveBeenCalled();
    expect(clicked).toHaveLength(1);
  });
});
