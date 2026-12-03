import { describe, expect, it, vi } from 'vitest';
import {
  CARD_DRAG_MIME,
  cardHandState,
  type CardHandProps,
} from '../../src/theme/card-hand-state';

type CardHandRuntime = Parameters<typeof cardHandState.selectCard>[1];

type CardHandHost = NonNullable<
  Parameters<typeof cardHandState.syncSlotGeometry>[0]
>;

const CARDS = [
  { id: 'c1', label: 'Card 1', content: 'A', backContent: 'BACK' },
  { id: 'c2', label: 'Card 2', content: 'B' },
  { id: 'c3', label: 'Card 3', content: 'C', disabled: true },
];

const makeRuntime = (
  overrides: Partial<CardHandRuntime> = {}
): CardHandRuntime => ({
  selectedIds: [],
  flippedIds: [],
  focusedIndex: 0,
  activeIndex: 0,
  setSelected: vi.fn(),
  setFlipped: vi.fn(),
  setFocused: vi.fn(),
  setHovered: vi.fn(),
  ...overrides,
});

describe('cardHandState', () => {
  it('resolves layout, mode, spread, and focus index defaults', () => {
    expect(cardHandState.resolveLayout({ cards: CARDS })).toBe('fan');
    expect(
      cardHandState.resolveLayout({ cards: CARDS, layout: 'compact' })
    ).toBe('compact');
    expect(cardHandState.resolveMode({ cards: CARDS })).toBe('single');
    expect(
      cardHandState.resolveMode({ cards: CARDS, selectionMode: 'multiple' })
    ).toBe('multiple');
    expect(cardHandState.resolveSpread({ cards: CARDS })).toBe(32);
    expect(
      cardHandState.resolveSpread({ cards: CARDS, fanSpreadDeg: 44 })
    ).toBe(44);
    expect(cardHandState.resolveFocusIdx(0, 0)).toBe(-1);
    expect(cardHandState.resolveFocusIdx(0, -2)).toBe(-1);
    expect(cardHandState.resolveFocusIdx(Number.NaN, 0)).toBe(-1);
    expect(cardHandState.resolveFocusIdx(5, 3)).toBe(2);
    expect(cardHandState.resolveFocusIdx(-2, 3)).toBe(0);
    expect(cardHandState.isDraggable({ cards: CARDS }, CARDS[0])).toBe(false);
    expect(
      cardHandState.isDraggable({ cards: CARDS, draggable: true }, CARDS[0])
    ).toBe(true);
    expect(
      cardHandState.isDraggable({ cards: CARDS, draggable: true }, CARDS[2])
    ).toBe(false);
  });

  it('syncs CSS custom properties onto slot hosts safely', () => {
    const propsMap = new Map<string, string>();
    const host: CardHandHost = {
      style: { setProperty: (k, v) => propsMap.set(k, v) },
    };
    cardHandState.syncSlotGeometry(null, {
      rotateDeg: 0,
      offsetX: 0,
      offsetY: 0,
      zIndex: 1,
    });
    cardHandState.syncSlotGeometry(host, {
      rotateDeg: -12,
      offsetX: -22,
      offsetY: 16,
      zIndex: 4,
    });
    expect(propsMap.get('--ch-rot')).toBe('-12deg');
    expect(propsMap.get('--ch-tx')).toBe('-22px');
    expect(propsMap.get('--ch-ty')).toBe('16px');
    expect(propsMap.get('--ch-z')).toBe('4');
  });

  it('selects enabled cards, ignores disabled ones, and respects controlled mode', () => {
    const onSelectionChange = vi.fn();
    const onCardActivate = vi.fn();
    const rt = makeRuntime();
    const props: CardHandProps = {
      cards: CARDS,
      onSelectionChange,
      onCardActivate,
    };

    cardHandState.selectCard(props, rt, CARDS[0]);
    expect(rt.setSelected).toHaveBeenCalledWith(['c1']);
    expect(onSelectionChange).toHaveBeenCalledWith(['c1']);
    expect(onCardActivate).toHaveBeenCalledWith('c1');

    cardHandState.selectCard(props, rt, CARDS[2]);
    expect(onCardActivate).toHaveBeenCalledTimes(1);

    const controlledRt = makeRuntime({ selectedIds: ['c1'] });
    cardHandState.selectCard(
      { ...props, selectedIds: ['c1'] },
      controlledRt,
      CARDS[1]
    );
    expect(controlledRt.setSelected).not.toHaveBeenCalled();
    expect(onSelectionChange).toHaveBeenLastCalledWith(['c2']);

    const onCardFlip = vi.fn();
    const flipRt = makeRuntime();
    cardHandState.selectCard(
      { ...props, flipOnClick: true, onCardFlip },
      flipRt,
      CARDS[0]
    );
    expect(flipRt.setFlipped).toHaveBeenCalledWith(['c1']);
    expect(onCardFlip).toHaveBeenCalledWith('c1', true);

    const noBackRt = makeRuntime();
    cardHandState.selectCard(
      { ...props, flipOnClick: true, onCardFlip },
      noBackRt,
      CARDS[1]
    );
    expect(noBackRt.setFlipped).not.toHaveBeenCalled();

    const ctrlFlipRt = makeRuntime();
    cardHandState.selectCard(
      { ...props, flipOnClick: true, onCardFlip },
      ctrlFlipRt,
      { ...CARDS[0], isFlipped: true }
    );
    expect(ctrlFlipRt.setFlipped).not.toHaveBeenCalled();
    expect(onCardFlip).toHaveBeenLastCalledWith('c1', false);
  });

  it('handles keyboard navigation, activation, Escape clearing, and drag data', () => {
    const focusFn = vi.fn();
    const selectors: string[] = [];
    const currentTarget: CardHandHost = {
      closest: (sel: string) => {
        selectors.push(sel);
        return {
          querySelector: (q: string) => {
            selectors.push(q);
            return { focus: focusFn };
          },
        };
      },
    };
    const preventDefault = vi.fn();
    const onSelectionChange = vi.fn();
    const rt = makeRuntime({ selectedIds: ['c1'] });
    const props: CardHandProps = { cards: CARDS, onSelectionChange };

    cardHandState.handleCardKeyDown(props, rt, {
      card: CARDS[0],
      index: 0,
      ev: { key: 'ArrowRight', preventDefault, currentTarget },
    });
    expect(rt.setFocused).toHaveBeenCalledWith(1);
    expect(focusFn).toHaveBeenCalledTimes(1);
    expect(selectors).toEqual([
      '[data-card-hand="true"]',
      '[data-card-index="1"]',
    ]);

    cardHandState.handleCardKeyDown(props, rt, {
      card: CARDS[1],
      index: 1,
      ev: { key: 'Home', preventDefault, currentTarget },
    });
    expect(rt.setFocused).toHaveBeenLastCalledWith(0);

    cardHandState.handleCardKeyDown(props, rt, {
      card: CARDS[0],
      index: 0,
      ev: { key: 'Tab', preventDefault, currentTarget },
    });
    expect(rt.setFocused).toHaveBeenCalledTimes(2);

    cardHandState.handleCardKeyDown(props, rt, {
      card: CARDS[0],
      index: 0,
      ev: { key: 'Enter', preventDefault, currentTarget },
    });
    expect(onSelectionChange).toHaveBeenCalledWith([]);

    cardHandState.handleCardKeyDown(props, rt, {
      card: CARDS[0],
      index: 0,
      ev: { key: ' ', preventDefault, currentTarget },
    });
    expect(onSelectionChange).toHaveBeenCalledTimes(2);

    const escapePrevent = vi.fn();
    const escapeSelected = vi.fn();
    const escRt = makeRuntime({
      selectedIds: ['c1'],
      setSelected: escapeSelected,
    });
    cardHandState.handleCardKeyDown(props, escRt, {
      card: CARDS[0],
      index: 0,
      ev: { key: 'Escape', preventDefault: escapePrevent, currentTarget },
    });
    expect(escapePrevent).toHaveBeenCalledTimes(1);
    expect(escapeSelected).toHaveBeenCalledWith([]);
    expect(onSelectionChange).toHaveBeenLastCalledWith([]);

    const emptyRt = makeRuntime({ selectedIds: [] });
    cardHandState.handleCardKeyDown(props, emptyRt, {
      card: CARDS[0],
      index: 0,
      ev: { key: 'Escape', preventDefault, currentTarget },
    });
    expect(emptyRt.setSelected).not.toHaveBeenCalled();

    const emptyNavRt = makeRuntime();
    cardHandState.handleCardKeyDown({ cards: [] }, emptyNavRt, {
      card: CARDS[0],
      index: 0,
      ev: { key: 'ArrowRight', currentTarget },
    });
    expect(emptyNavRt.setFocused).not.toHaveBeenCalled();

    const dragMap = new Map<string, string>();
    cardHandState.handleCardDragStart(CARDS[0], {
      dataTransfer: { setData: (k, v) => dragMap.set(k, v) },
    });
    expect(dragMap.get(CARD_DRAG_MIME)).toBe('c1');
    expect(dragMap.get('text/plain')).toBe('c1');

    const disabledMap = new Map<string, string>();
    cardHandState.handleCardDragStart(CARDS[2], {
      dataTransfer: { setData: (k, v) => disabledMap.set(k, v) },
    });
    expect(disabledMap.size).toBe(0);
  });

  it('handles missing optional callbacks, focus methods, and preventDefault safely', () => {
    const rt = makeRuntime({ selectedIds: ['c1'] });
    expect(() =>
      cardHandState.selectCard(
        { cards: CARDS, flipOnClick: true },
        rt,
        CARDS[0]
      )
    ).not.toThrow();
    expect(rt.setSelected).toHaveBeenCalledWith([]);
    expect(rt.setFlipped).toHaveBeenCalledWith(['c1']);

    const noFocusHost: CardHandHost = {
      closest: () => ({ querySelector: () => ({}) }),
    };
    expect(() =>
      cardHandState.handleCardKeyDown({ cards: CARDS }, rt, {
        card: CARDS[0],
        index: 0,
        ev: { key: 'ArrowRight', currentTarget: noFocusHost },
      })
    ).not.toThrow();
    expect(rt.setFocused).toHaveBeenCalledWith(1);

    expect(() =>
      cardHandState.handleCardKeyDown({ cards: CARDS }, rt, {
        card: CARDS[0],
        index: 0,
        ev: { key: 'Escape' },
      })
    ).not.toThrow();

    expect(() =>
      cardHandState.handleCardKeyDown({ cards: CARDS }, rt, {
        card: CARDS[0],
        index: 0,
        ev: { key: 'Enter' },
      })
    ).not.toThrow();
  });
});
