import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { CardHand } from '../../src/components/organisms/card-hand';
import { cardFlightRuntime } from '../../src/theme/card-flight-runtime';
import type {
  cardHandState,
  CardHandProps,
} from '../../src/theme/card-hand-state';
import { findTreeNode, runWithMockStates } from './react-tree-helper';

type CardHandHost = NonNullable<
  Parameters<typeof cardHandState.syncSlotGeometry>[0]
>;

const SAMPLE_CARDS = [
  { id: 'ace', label: 'Ace of Spades', content: 'ACE' },
  { id: 'king', label: 'King of Hearts', content: 'KING' },
  { id: 'queen', label: 'Queen of Clubs', content: 'QUEEN', disabled: true },
];

function runHandWithState(
  props: CardHandProps,
  vals: readonly [readonly string[], readonly string[], number, number]
) {
  const { tree, setters } = runWithMockStates(() => CardHand(props), vals);
  return {
    tree,
    setSelected: setters[0]!,
    setFlipped: setters[1]!,
    setFocused: setters[2]!,
    setHovered: setters[3]!,
  };
}

describe('CardHand', () => {
  it('renders fanned listbox, empty French state, and multiple selection markup', () => {
    const html = renderToStaticMarkup(
      <CardHand
        cards={SAMPLE_CARDS}
        className="custom-hand"
        draggable={true}
        defaultSelectedIds={['ace']}
      />
    );
    expect(html).toContain('role="listbox"');
    expect(html).toContain('class="card_hand custom-hand"');
    expect(html).toContain('aria-label="Player card hand"');
    expect(html).toContain('data-testid="card-hand"');
    expect(html).toContain('data-layout="fan"');
    expect(html).toContain('data-testid="card-hand-card-ace"');
    expect(html).toContain('data-testid="card-hand-flip-ace"');
    expect(html).toContain('aria-multiselectable="false"');
    expect(html).toContain('tabindex="0"');
    expect(html).toContain('tabindex="-1"');
    expect(html).toContain('data-selected="true"');
    expect(html).toContain('aria-disabled="true"');

    const emptyHtml = renderToStaticMarkup(<CardHand cards={[]} locale="fr" />);
    expect(emptyHtml).toContain('class="card_hand"');
    expect(emptyHtml).toContain('role="region"');
    expect(emptyHtml).toContain('Aucune carte en main');
    expect(emptyHtml).toContain('data-testid="card-hand-empty"');
    expect(emptyHtml).not.toContain('aria-multiselectable');

    const multiHtml = renderToStaticMarkup(
      <CardHand
        cards={SAMPLE_CARDS}
        selectionMode="multiple"
        ariaLabel="Custom hand"
      />
    );
    expect(multiHtml).toContain('aria-multiselectable="true"');
    expect(multiHtml).toContain('aria-label="Custom hand"');
    expect(multiHtml).not.toContain('data-selected="true"');
  });

  it('wires slot ref, click, focus, pointer hover, keyboard nav, and drag start handlers', () => {
    const onSelectionChange = vi.fn();
    const onCardActivate = vi.fn();
    const { tree, setSelected, setFocused, setHovered } = runHandWithState(
      {
        cards: SAMPLE_CARDS,
        draggable: true,
        onSelectionChange,
        onCardActivate,
      },
      [[], [], 0, 1]
    );

    const ace = findTreeNode(
      tree,
      (p) => p['data-testid'] === 'card-hand-card-ace'
    )!;
    const king = findTreeNode(
      tree,
      (p) => p['data-testid'] === 'card-hand-card-king'
    )!;
    expect(ace.tabIndex).toBe(0);
    expect(king.tabIndex).toBe(-1);

    const trackSpy = vi
      .spyOn(cardFlightRuntime, 'trackCard')
      .mockImplementation(() => undefined);
    const snapSpy = vi
      .spyOn(cardFlightRuntime, 'snapshotCard')
      .mockImplementation(() => undefined);
    const vars = new Map<string, string>();
    const host: CardHandHost = {
      style: { setProperty: (k, v) => void vars.set(k, v) },
    };
    (ace.ref as (el: CardHandHost) => void)(host);
    expect(vars.get('--ch-tx')).toBe('-22px');
    expect(trackSpy).toHaveBeenCalledWith('ace', host);

    (ace.onClick as (ev: { currentTarget: object }) => void)({
      currentTarget: host,
    });
    expect(snapSpy).toHaveBeenCalledWith('ace', host);
    trackSpy.mockRestore();
    snapSpy.mockRestore();
    expect(setSelected).toHaveBeenCalledWith(['ace']);
    expect(onSelectionChange).toHaveBeenCalledWith(['ace']);
    expect(onCardActivate).toHaveBeenCalledWith('ace');

    (ace.onFocus as () => void)();
    expect(setFocused).toHaveBeenCalledWith(0);

    const inner = findTreeNode(
      tree,
      (p) => p.className === 'card_hand_card_inner'
    )!;
    (inner.onPointerEnter as () => void)();
    expect(setHovered).toHaveBeenCalledWith(0);
    (inner.onPointerLeave as () => void)();
    expect(setHovered).toHaveBeenCalledWith(-1);

    (ace.onKeyDown as (ev: { key: string }) => void)({ key: 'ArrowRight' });
    expect(setFocused).toHaveBeenLastCalledWith(1);

    const dragAttrs = new Map<string, string>();
    const dragHost = {
      style: {
        setProperty: (k: string, v: string) => void vars.set(k, v),
        removeProperty: (k: string) => {
          vars.delete(k);
          return '';
        },
      },
      setAttribute: (k: string, v: string) => void dragAttrs.set(k, v),
    };
    (ace.onPointerDown as (ev: Record<string, unknown>) => void)({
      clientX: 0,
      clientY: 0,
      currentTarget: dragHost,
    });
    (ace.onPointerMove as (ev: Record<string, unknown>) => void)({
      clientX: 25,
      clientY: 10,
      currentTarget: dragHost,
    });
    expect(dragAttrs.get('data-dragging')).toBe('true');
    (ace.onPointerUp as (ev: Record<string, unknown>) => void)({
      clientX: 25,
      clientY: 10,
      currentTarget: dragHost,
    });
    expect(dragAttrs.get('data-dragging')).toBe('false');

    (ace.onClick as (ev: { currentTarget: object }) => void)({
      currentTarget: dragHost,
    });
    expect(onCardActivate).toHaveBeenCalledTimes(1);
  });

  it('initializes empty selection/unhovered state and computes activeIndex from hover or focus', () => {
    const initialStates: unknown[] = [];
    const spy = vi
      .spyOn(React, 'useState')
      .mockImplementation((...args: unknown[]) => {
        const init = args[0];
        const val =
          typeof init === 'function' ? (init as () => unknown)() : init;
        initialStates.push(val);
        return [val, vi.fn()];
      });
    try {
      CardHand({ cards: SAMPLE_CARDS });
    } finally {
      spy.mockRestore();
    }
    expect(initialStates[0]).toEqual([]);
    expect(initialStates[3]).toBe(-1);

    const measureTx = (hovered: number) => {
      const { tree } = runHandWithState({ cards: SAMPLE_CARDS }, [
        [],
        [],
        2,
        hovered,
      ]);
      const ace = findTreeNode(
        tree,
        (p) => p['data-testid'] === 'card-hand-card-ace'
      )!;
      const vars = new Map<string, string>();
      (ace.ref as (el: CardHandHost) => void)({
        style: { setProperty: (k, v) => void vars.set(k, v) },
      });
      return vars.get('--ch-tx');
    };
    expect(measureTx(-1)).toBe('-22px');
    expect(measureTx(0)).toBe('0px');
  });
});
