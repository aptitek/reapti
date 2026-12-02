import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { CardHand } from '../../src/components/molecules/card-hand';
import type {
  cardHandState,
  CardHandProps,
} from '../../src/theme/card-hand-state';
import { findTreeNode } from './react-tree-helper';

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
  vals: readonly [readonly string[], number, number]
) {
  let idx = 0;
  const setters = [vi.fn(), vi.fn(), vi.fn()];
  const spy = vi.spyOn(React, 'useState').mockImplementation(() => {
    const i = idx;
    idx += 1;
    return [vals[i], setters[i]];
  });
  try {
    return {
      tree: CardHand(props),
      setSelected: setters[0]!,
      setFocused: setters[1]!,
      setHovered: setters[2]!,
    };
  } finally {
    spy.mockRestore();
  }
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
    expect(html).toContain('tabindex="0"');
    expect(html).toContain('tabindex="-1"');
    expect(html).toContain('data-selected="true"');
    expect(html).toContain('aria-disabled="true"');

    const emptyHtml = renderToStaticMarkup(<CardHand cards={[]} locale="fr" />);
    expect(emptyHtml).toContain('class="card_hand"');
    expect(emptyHtml).toContain('role="region"');
    expect(emptyHtml).toContain('Aucune carte en main');
    expect(emptyHtml).toContain('data-testid="card-hand-empty"');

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
      [[], 0, 1]
    );

    const ace = findTreeNode(
      tree,
      (p) => p['data-testid'] === 'card-hand-card-ace'
    )!;
    const vars = new Map<string, string>();
    const host: CardHandHost = {
      style: { setProperty: (k, v) => void vars.set(k, v) },
    };
    (ace.ref as (el: CardHandHost) => void)(host);
    expect(vars.get('--ch-tx')).toBe('-22px');

    (ace.onClick as () => void)();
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

    const setData = vi.fn();
    (
      ace.onDragStart as (ev: {
        dataTransfer: { setData: typeof setData };
      }) => void
    )({
      dataTransfer: { setData },
    });
    expect(setData).toHaveBeenCalledWith('application/x-reapti-card', 'ace');
  });
});
