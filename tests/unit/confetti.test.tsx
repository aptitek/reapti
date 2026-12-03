import { renderToStaticMarkup } from 'react-dom/server';
import { Box } from 'styled-system/jsx';
import { describe, expect, it } from 'vitest';
import { Confetti } from '../../src/components/atoms/confetti.tsx';
import type {
  ConfettiContext2D,
  ConfettiRef,
} from '../../src/theme/confetti-physics.ts';
import { confettiRuntime } from '../../src/theme/confetti-runtime.ts';

function createCanvasMock() {
  const ctx = {
    clearRect: () => undefined,
    save: () => undefined,
    restore: () => undefined,
    translate: () => undefined,
    rotate: () => undefined,
    scale: () => undefined,
    beginPath: () => undefined,
    closePath: () => undefined,
    moveTo: () => undefined,
    lineTo: () => undefined,
    arc: () => undefined,
    fillRect: () => undefined,
    fill: () => undefined,
    setTransform: () => undefined,
  } as unknown as ConfettiContext2D;
  return {
    width: 400,
    height: 200,
    clientWidth: 400,
    clientHeight: 200,
    getContext: () => ctx,
  } as unknown as HTMLCanvasElement;
}

describe('Confetti Atom', () => {
  it('renders accessible canvas region with default and localized labels', () => {
    const html = renderToStaticMarkup(<Confetti />);
    expect(html).toContain('class="confetti_root"');
    expect(html).toContain('role="region"');
    expect(html).toContain('aria-label="Animated confetti celebration canvas"');
    expect(html).toContain('data-manual="false"');
    expect(html).toContain('data-testid="confetti-root"');
    expect(html).toContain('data-testid="confetti-root-canvas"');
    expect(html).toContain('aria-hidden="true"');
    expect(html).not.toContain('confetti_content');

    const customHtml = renderToStaticMarkup(
      <Confetti
        id="hero-confetti"
        className="custom_stage"
        locale="fr"
        manualstart={true}
        dataTestId="hero-burst"
      >
        <Box data-testid="inner-slot" />
      </Confetti>
    );
    expect(customHtml).toContain('id="hero-confetti"');
    expect(customHtml).toContain('class="confetti_root custom_stage"');
    expect(customHtml).toContain(
      'aria-label="Toile d’animation festive de confettis"'
    );
    expect(customHtml).toContain('data-manual="true"');
    expect(customHtml).toContain('data-testid="hero-burst"');
    expect(customHtml).toContain('data-testid="hero-burst-content"');
    expect(customHtml).toContain('data-testid="inner-slot"');

    const ariaHtml = renderToStaticMarkup(
      <Confetti ariaLabel="Custom celebration">{null}</Confetti>
    );
    expect(ariaHtml).toContain('aria-label="Custom celebration"');
    expect(ariaHtml).not.toContain('confetti_content');
  });

  it('wires canvas ref callback to confettiRuntime and exposes imperative ref', () => {
    const refObj: { current: ConfettiRef | null } = { current: null };
    const el = Confetti({
      ref: refObj,
      manualstart: true,
      options: { particleCount: 5 },
    });
    const children = el.props as {
      readonly children: readonly [
        {
          readonly props: {
            readonly ref: (
              n: HTMLCanvasElement | null
            ) => (() => void) | undefined;
          };
        },
        unknown,
      ];
    };
    const canvas = createCanvasMock();
    const cleanup = children.children[0].props.ref(canvas);
    expect(refObj.current).not.toBeNull();
    expect(confettiRuntime.getInstance(canvas)?.getParticleCount()).toBe(0);

    refObj.current?.fire({ particleCount: 7 });
    expect(confettiRuntime.getInstance(canvas)?.getParticleCount()).toBe(7);

    cleanup?.();
    expect(refObj.current).toBeNull();
  });
});
