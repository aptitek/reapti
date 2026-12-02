import { describe, expect, it, vi } from 'vitest';
import { cardDeckState } from '../../src/theme/card-deck-state';

type CardDeckHost = NonNullable<
  Parameters<typeof cardDeckState.syncLayerTransform>[0]
>;

describe('cardDeckState', () => {
  it('resolves variant, faceUp, showCount, maxLayers, and interactivity', () => {
    expect(cardDeckState.resolveVariant({ count: 5 })).toBe('neat');
    expect(cardDeckState.resolveVariant({ count: 5, variant: 'messy' })).toBe(
      'messy'
    );
    expect(cardDeckState.resolveFaceUp({ count: 5 })).toBe(false);
    expect(cardDeckState.resolveFaceUp({ count: 5, faceUp: true })).toBe(true);
    expect(cardDeckState.resolveShowCount({ count: 5 })).toBe(true);
    expect(cardDeckState.resolveShowCount({ count: 5, showCount: false })).toBe(
      false
    );
    expect(cardDeckState.resolveMaxLayers({ count: 5 })).toBe(5);
    expect(
      cardDeckState.resolveMaxLayers({ count: 5, maxVisibleLayers: 3 })
    ).toBe(3);

    const onDraw = vi.fn();
    const onEmptyClick = vi.fn();
    expect(cardDeckState.isInteractive({ count: 5 })).toBe(false);
    expect(cardDeckState.isInteractive({ count: 5, onDraw })).toBe(true);
    expect(
      cardDeckState.isInteractive({ count: 5, onDraw, disabled: true })
    ).toBe(false);
    expect(cardDeckState.isInteractive({ count: 0, onDraw })).toBe(false);
    expect(cardDeckState.isInteractive({ count: 0, onEmptyClick })).toBe(true);
  });

  it('syncs stack layer CSS custom properties safely', () => {
    const vars = new Map<string, string>();
    const host: CardDeckHost = {
      style: { setProperty: (k, v) => vars.set(k, v) },
    };
    cardDeckState.syncLayerTransform(null, {
      index: 0,
      offsetX: 0,
      offsetY: 0,
      rotateDeg: 0,
    });
    cardDeckState.syncLayerTransform(host, {
      index: 2,
      offsetX: 8,
      offsetY: -6,
      rotateDeg: 3.5,
    });
    expect(vars.get('--cd-tx')).toBe('8px');
    expect(vars.get('--cd-ty')).toBe('-6px');
    expect(vars.get('--cd-rot')).toBe('3.5deg');
    expect(vars.get('--cd-z')).toBe('3');
  });

  it('triggers draw or empty actions via click and keyboard activation', () => {
    const onDraw = vi.fn();
    const onEmptyClick = vi.fn();
    const preventDefault = vi.fn();

    cardDeckState.triggerDeckAction({ count: 3, onDraw, disabled: true });
    expect(onDraw).not.toHaveBeenCalled();

    cardDeckState.triggerDeckAction({ count: 3, onDraw });
    expect(onDraw).toHaveBeenCalledTimes(1);

    cardDeckState.triggerDeckAction({ count: 0, onEmptyClick });
    expect(onEmptyClick).toHaveBeenCalledTimes(1);

    cardDeckState.handleDeckKeyDown(
      { count: 3, onDraw },
      { key: 'Escape', preventDefault }
    );
    expect(preventDefault).not.toHaveBeenCalled();

    cardDeckState.handleDeckKeyDown(
      { count: 3, onDraw },
      { key: 'Enter', preventDefault }
    );
    expect(onDraw).toHaveBeenCalledTimes(2);
    expect(preventDefault).toHaveBeenCalledTimes(1);

    cardDeckState.handleDeckKeyDown(
      { count: 0, onEmptyClick },
      { key: ' ', preventDefault }
    );
    expect(onEmptyClick).toHaveBeenCalledTimes(2);
  });
});
