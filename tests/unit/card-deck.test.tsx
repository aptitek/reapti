import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { CardDeck } from '../../src/components/organisms/card-deck';
import type { cardDeckState } from '../../src/theme/card-deck-state';
import { cardFlightRuntime } from '../../src/theme/card-flight-runtime';
import { findTreeNode, type TreeProps } from './react-tree-helper';

type CardDeckHost = NonNullable<
  Parameters<typeof cardDeckState.syncLayerTransform>[0]
>;

describe('CardDeck', () => {
  it('renders face-down cascaded stack, face-up messy pile, and French empty slot', () => {
    const faceDownHtml = renderToStaticMarkup(
      <CardDeck
        count={12}
        variant="cascaded"
        backContent="BACK"
        onDraw={() => undefined}
        className="my-deck"
      />
    );
    expect(faceDownHtml).toContain('role="button"');
    expect(faceDownHtml).toContain('class="card_deck my-deck"');
    expect(faceDownHtml).toContain('data-variant="cascaded"');
    expect(faceDownHtml).toContain('data-face-up="false"');
    expect(faceDownHtml).toContain('data-testid="card-deck"');
    expect(faceDownHtml).toContain('data-testid="card-deck-count"');
    expect(faceDownHtml).toContain(
      'data-testid="card-deck-layer-0" aria-hidden="true"'
    );
    expect(faceDownHtml).toContain('data-testid="card-deck-top"');
    expect(faceDownHtml).toContain('data-testid="card-deck-flip"');
    expect(faceDownHtml.match(/data-testid="card-deck-flip"/g)).toHaveLength(1);
    expect(faceDownHtml).toContain('aria-hidden="true"');
    expect(faceDownHtml).toContain('class="card_deck_layer card_deck_top"');
    expect(faceDownHtml).toContain('class="card_deck_layer"');
    expect(faceDownHtml).toContain('Card draw deck (12)');
    expect(faceDownHtml).toContain('BACK');

    const faceUpHtml = renderToStaticMarkup(
      <CardDeck
        count={4}
        faceUp={true}
        variant="messy"
        topCard="ACE OF SPADES"
        backContent="BACK"
        showCount={false}
        ariaLabel="Discard pile"
      />
    );
    expect(faceUpHtml).toContain('role="region"');
    expect(faceUpHtml).toContain('class="card_deck"');
    expect(faceUpHtml).toContain('aria-label="Discard pile"');
    expect(faceUpHtml).toContain('data-face-up="true"');
    expect(faceUpHtml).toContain('data-top="true" data-face-up="true"');
    expect(faceUpHtml).not.toContain('card_sr_only');
    expect(faceUpHtml).toContain('ACE OF SPADES');
    expect(faceUpHtml).toContain('BACK');
    expect(faceUpHtml).not.toContain('card-deck-count');

    const faceUpNoTopHtml = renderToStaticMarkup(
      <CardDeck count={2} faceUp={true} backContent="ONLY_BACK" />
    );
    expect(faceUpNoTopHtml).toContain('data-top="true" data-face-up="false"');
    expect(faceUpNoTopHtml).toContain('ONLY_BACK');

    const emptyHtml = renderToStaticMarkup(
      <CardDeck count={0} locale="fr" onEmptyClick={() => undefined} />
    );
    expect(emptyHtml).toContain('Tas de pioche vide');
    expect(emptyHtml).toContain(
      'data-testid="card-deck-empty" class="card_deck_empty">Tas de pioche vide'
    );
    expect(emptyHtml).toContain('role="button"');
    expect(emptyHtml).not.toContain('card-deck-top');

    const defaultFaceUpAria = renderToStaticMarkup(
      <CardDeck count={3} faceUp={true} topCard="TOP" />
    );
    expect(defaultFaceUpAria).toContain('aria-label="Face-up deck pile (3)"');
    expect(defaultFaceUpAria).toContain('data-count="3"');

    const faceDownWithTop = renderToStaticMarkup(
      <CardDeck count={2} faceUp={false} topCard="TOP" backContent="BACK" />
    );
    expect(faceDownWithTop).toContain('data-top="true" data-face-up="false"');

    const emptyStatic = renderToStaticMarkup(<CardDeck count={0} />);
    expect(emptyStatic).toContain('aria-label="Empty deck pile"');
    expect(emptyStatic).toContain('role="region"');

    const negativeCount = renderToStaticMarkup(<CardDeck count={-1} />);
    expect(negativeCount).toContain('aria-label="Empty deck pile"');
  });

  it('wires layer ref transforms and interactive click/keyboard draw handlers', () => {
    const onDraw = vi.fn();
    const setFaceUp = vi.fn();
    const spy = vi
      .spyOn(React, 'useState')
      .mockImplementation(() => [false, setFaceUp]);
    let tree: ReturnType<typeof CardDeck>;
    try {
      tree = CardDeck({
        count: 3,
        variant: 'cascaded',
        backContent: 'BACK',
        topCard: 'TOP',
        flipOnClick: true,
        onDraw,
      });
    } finally {
      spy.mockRestore();
    }

    const topLayer = findTreeNode(
      tree,
      (p) => p['data-testid'] === 'card-deck-top'
    )!;
    const vars = new Map<string, string>();
    const host: CardDeckHost = {
      style: { setProperty: (k, v) => void vars.set(k, v) },
    };
    (topLayer.ref as (el: CardDeckHost) => void)(host);
    expect(vars.get('--cd-tx')).toBe('8px');
    expect(vars.get('--cd-ty')).toBe('-6px');

    const snapSpy = vi
      .spyOn(cardFlightRuntime, 'snapshotDeck')
      .mockImplementation(() => undefined);
    const fakeTarget = {};
    const rootProps = tree.props as TreeProps;
    (rootProps.onClick as (ev: { currentTarget: unknown }) => void)({
      currentTarget: fakeTarget,
    });
    (
      rootProps.onKeyDown as (ev: {
        key: string;
        currentTarget: unknown;
      }) => void
    )({ key: 'Enter', currentTarget: fakeTarget });
    expect(snapSpy).toHaveBeenCalledTimes(2);
    expect(snapSpy).toHaveBeenCalledWith(fakeTarget);
    snapSpy.mockRestore();
    expect(onDraw).toHaveBeenCalledTimes(2);
  });
});
