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
    const onFaceUpChange = vi.fn();
    const setFaceUp = vi.fn();
    expect(cardDeckState.isInteractive({ count: 5 })).toBe(false);
    expect(cardDeckState.isInteractive({ count: 5, onDraw })).toBe(true);
    expect(
      cardDeckState.isInteractive({ count: 5, flipOnClick: true, topCard: 'T' })
    ).toBe(true);
    expect(cardDeckState.isInteractive({ count: 5, flipOnClick: true })).toBe(
      false
    );
    expect(
      cardDeckState.isInteractive({ count: 5, onDraw, disabled: true })
    ).toBe(false);
    expect(cardDeckState.isInteractive({ count: 0, onDraw })).toBe(false);
    expect(cardDeckState.isInteractive({ count: 0, onEmptyClick })).toBe(true);

    const topProps = cardDeckState.buildTopFlipProps(
      { count: 5, topCard: 'TOP', backContent: 'BACK', tiltStrength: 0.8 },
      false,
      'deck-flip'
    );
    expect(topProps.isFlipped).toBe(true);
    expect(topProps.tiltStrength).toBe(0.8);
    expect(topProps.flipOnClick).toBe(false);
    expect(topProps.ratio).toBe('63/88');
    expect(topProps.elevation).toBe(3);
    expect(topProps.interactive).toBe(true);

    const noTopProps = cardDeckState.buildTopFlipProps(
      { count: 5, backContent: 'BACK', disabled: true },
      true,
      'deck-back'
    );
    expect(noTopProps.frontContent).toBe('BACK');
    expect(noTopProps.isFlipped).toBe(false);
    expect(noTopProps.interactive).toBe(false);

    cardDeckState.triggerDeckAction(
      { count: 3, flipOnClick: true, topCard: 'T', onFaceUpChange },
      false,
      setFaceUp
    );
    expect(setFaceUp).toHaveBeenCalledWith(true);
    expect(onFaceUpChange).toHaveBeenCalledWith(true);

    const controlledSet = vi.fn();
    cardDeckState.triggerDeckAction(
      {
        count: 3,
        flipOnClick: true,
        faceUp: true,
        topCard: 'T',
        onFaceUpChange,
      },
      true,
      controlledSet
    );
    expect(controlledSet).not.toHaveBeenCalled();
    expect(onFaceUpChange).toHaveBeenLastCalledWith(false);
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

  it('guards deck flips when empty or flipOnClick is disabled and defaults faceUp to false', () => {
    const onFaceUpChange = vi.fn();
    const setFaceUp = vi.fn();

    cardDeckState.triggerDeckAction(
      { count: 0, flipOnClick: true, topCard: 'T', onFaceUpChange },
      false,
      setFaceUp
    );
    cardDeckState.triggerDeckAction(
      { count: -1, flipOnClick: true, topCard: 'T', onFaceUpChange },
      false,
      setFaceUp
    );
    cardDeckState.triggerDeckAction(
      { count: 3, flipOnClick: false, topCard: 'T', onFaceUpChange },
      false,
      setFaceUp
    );
    expect(setFaceUp).not.toHaveBeenCalled();
    expect(onFaceUpChange).not.toHaveBeenCalled();

    cardDeckState.triggerDeckAction({
      count: 3,
      flipOnClick: true,
      topCard: 'T',
      onFaceUpChange,
    });
    expect(onFaceUpChange).toHaveBeenCalledWith(true);

    const customDeck = cardDeckState.buildTopFlipProps(
      { count: 2, ratio: '4/3', elevation: 5, topCard: 'A', backContent: 'B' },
      true,
      'custom-top'
    );
    expect(customDeck.ratio).toBe('4/3');
    expect(customDeck.elevation).toBe(5);
  });
});
