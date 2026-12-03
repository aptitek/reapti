import { describe, expect, it, vi } from 'vitest';
import {
  cardGridState,
  type CardGridProps,
} from '../../src/theme/card-grid-state';

type CardGridHost = NonNullable<
  Parameters<typeof cardGridState.syncColumns>[0]
>;

const CARDS = [
  { id: 'c1', label: 'Card 1', content: '1', backContent: 'B' },
  { id: 'c2', label: 'Card 2', content: '2', disabled: true },
];

describe('cardGridState', () => {
  it('resolves flags, header visibility, and column CSS variable sync', () => {
    expect(cardGridState.resolveAllowFullscreen({ cards: CARDS })).toBe(true);
    expect(
      cardGridState.resolveAllowFullscreen({
        cards: CARDS,
        allowFullscreen: false,
      })
    ).toBe(false);
    expect(cardGridState.resolveSelectedIds({ cards: CARDS })).toEqual([]);
    expect(
      cardGridState.resolveSelectedIds({ cards: CARDS, selectedIds: ['c1'] })
    ).toEqual(['c1']);
    expect(cardGridState.hasHeader({ cards: CARDS })).toBe(true);
    expect(
      cardGridState.hasHeader({ cards: CARDS, allowFullscreen: false })
    ).toBe(false);
    expect(
      cardGridState.hasHeader({
        cards: CARDS,
        allowFullscreen: false,
        title: 'Deck',
      })
    ).toBe(true);

    const vars = new Map<string, string>();
    const host: CardGridHost = {
      style: {
        setProperty: (k, v) => vars.set(k, v),
        removeProperty: (k) => {
          vars.delete(k);
          return '';
        },
      },
    };
    expect(cardGridState.hasFixedCols({ cards: CARDS })).toBe(false);
    expect(cardGridState.hasFixedCols({ cards: CARDS, columns: 0 })).toBe(
      false
    );
    expect(cardGridState.hasFixedCols({ cards: CARDS, columns: -2 })).toBe(
      false
    );
    expect(cardGridState.hasFixedCols({ cards: CARDS, columns: 3 })).toBe(true);
    cardGridState.syncColumns(null, 4);
    cardGridState.syncColumns(host, 4.7);
    expect(vars.get('--cg-cols')).toBe('4');
    cardGridState.syncColumns(host, 0);
    expect(vars.has('--cg-cols')).toBe(false);
    cardGridState.syncColumns({ style: { setProperty: () => undefined } }, 0);
  });

  it('toggles fullscreen, closes on Escape, and handles card selection', () => {
    const setInner = vi.fn();
    const onFullscreenChange = vi.fn();
    const onCardSelect = vi.fn();
    const props: CardGridProps = {
      cards: CARDS,
      onFullscreenChange,
      onCardSelect,
    };

    cardGridState.toggleFullscreen(props, false, setInner);
    expect(setInner).toHaveBeenCalledWith(true);
    expect(onFullscreenChange).toHaveBeenCalledWith(true);

    const controlledSet = vi.fn();
    cardGridState.toggleFullscreen(
      { ...props, fullscreen: true },
      true,
      controlledSet
    );
    expect(controlledSet).not.toHaveBeenCalled();
    expect(onFullscreenChange).toHaveBeenLastCalledWith(false);

    const preventDefault = vi.fn();
    cardGridState.closeFullscreenOnEscape(props, {
      fullscreen: false,
      ev: { key: 'Escape', preventDefault },
      setInner,
    });
    expect(preventDefault).not.toHaveBeenCalled();

    cardGridState.closeFullscreenOnEscape(props, {
      fullscreen: true,
      ev: { key: 'Enter', preventDefault },
      setInner,
    });
    expect(preventDefault).not.toHaveBeenCalled();

    cardGridState.closeFullscreenOnEscape(props, {
      fullscreen: true,
      ev: { key: 'Escape', preventDefault },
      setInner,
    });
    expect(preventDefault).toHaveBeenCalledTimes(1);
    expect(setInner).toHaveBeenLastCalledWith(false);

    cardGridState.selectGridCard(props, CARDS[1]);
    expect(onCardSelect).not.toHaveBeenCalled();

    cardGridState.handleGridCardKeyDown(props, CARDS[0], {
      ev: { key: 'Tab', preventDefault },
    });
    expect(onCardSelect).not.toHaveBeenCalled();

    const onCardFlip = vi.fn();
    const setFlipped = vi.fn();
    cardGridState.handleGridCardKeyDown(
      { ...props, flipOnClick: true, onCardFlip },
      CARDS[0],
      { ev: { key: 'Enter', preventDefault }, flippedIds: [], setFlipped }
    );
    cardGridState.handleGridCardKeyDown(props, CARDS[0], {
      ev: { key: ' ', preventDefault },
    });
    expect(onCardSelect).toHaveBeenCalledTimes(2);
    expect(setFlipped).toHaveBeenCalledWith(['c1']);
    expect(onCardFlip).toHaveBeenCalledWith('c1', true);

    const noBackSet = vi.fn();
    cardGridState.selectGridCard(
      { cards: CARDS, flipOnClick: true, onCardFlip },
      { id: 'nb', label: 'No Back', content: 'X' },
      { flippedIds: [], setFlipped: noBackSet }
    );
    expect(noBackSet).not.toHaveBeenCalled();

    const ctrlSet = vi.fn();
    cardGridState.selectGridCard(
      { cards: CARDS, flipOnClick: true, onCardFlip },
      { ...CARDS[0], isFlipped: true },
      { flippedIds: [], setFlipped: ctrlSet }
    );
    expect(ctrlSet).not.toHaveBeenCalled();
    expect(onCardFlip).toHaveBeenLastCalledWith('c1', false);
  });

  it('handles optional callbacks, cell interactivity, and keyboard flip context defaults', () => {
    const setInner = vi.fn();
    expect(() =>
      cardGridState.toggleFullscreen({ cards: CARDS }, false, setInner)
    ).not.toThrow();
    expect(setInner).toHaveBeenCalledWith(true);

    expect(cardGridState.isCellInteractive({ cards: CARDS }, CARDS[0])).toBe(
      false
    );
    expect(
      cardGridState.isCellInteractive(
        { cards: CARDS, onCardSelect: vi.fn() },
        CARDS[0]
      )
    ).toBe(true);
    expect(
      cardGridState.isCellInteractive(
        { cards: CARDS, flipOnClick: true },
        CARDS[0]
      )
    ).toBe(true);
    expect(
      cardGridState.isCellInteractive(
        { cards: CARDS, onCardSelect: vi.fn() },
        CARDS[1]
      )
    ).toBe(false);

    const setFlipped = vi.fn();
    expect(() =>
      cardGridState.selectGridCard(
        { cards: CARDS, flipOnClick: true },
        CARDS[0],
        { flippedIds: [], setFlipped }
      )
    ).not.toThrow();
    expect(setFlipped).toHaveBeenCalledWith(['c1']);

    const onCardFlip = vi.fn();
    cardGridState.selectGridCard(
      { cards: CARDS, flipOnClick: true, onCardFlip },
      CARDS[0]
    );
    expect(onCardFlip).toHaveBeenCalledWith('c1', true);

    const toggleOffSet = vi.fn();
    cardGridState.handleGridCardKeyDown(
      { cards: CARDS, flipOnClick: true, onCardFlip },
      CARDS[0],
      {
        ev: { key: 'Enter' },
        flippedIds: ['c1'],
        setFlipped: toggleOffSet,
      }
    );
    expect(toggleOffSet).toHaveBeenCalledWith([]);
    expect(onCardFlip).toHaveBeenLastCalledWith('c1', false);

    const defaultIdsSet = vi.fn();
    cardGridState.handleGridCardKeyDown(
      { cards: CARDS, flipOnClick: true },
      CARDS[0],
      { ev: { key: 'Enter' }, setFlipped: defaultIdsSet }
    );
    expect(defaultIdsSet).toHaveBeenCalledWith(['c1']);
  });
});
