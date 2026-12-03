import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { CardGrid } from '../../src/components/organisms/card-grid';
import type {
  cardGridState,
  CardGridProps,
} from '../../src/theme/card-grid-state';
import { findTreeNode, runWithMockStates } from './react-tree-helper';

type CardGridHost = NonNullable<
  Parameters<typeof cardGridState.syncColumns>[0]
>;

const DECK_CARDS = [
  { id: 'c1', label: 'Solaris 042', content: 'SOLARIS' },
  { id: 'c2', label: 'Nebula 019', content: 'NEBULA', disabled: true },
];

function runGridWithState(props: CardGridProps, initialFs: boolean) {
  const { tree, setters } = runWithMockStates(
    () => CardGrid(props),
    [initialFs, []]
  );
  return { tree, setInnerFs: setters[0]!, setFlipped: setters[1]! };
}

describe('CardGrid', () => {
  it('renders inline grid, fullscreen dialog, empty French state, and headerless mode', () => {
    const inlineHtml = renderToStaticMarkup(
      <CardGrid
        cards={DECK_CARDS}
        title="Starter Deck"
        columns={3}
        selectedIds={['c1']}
        onCardSelect={() => undefined}
        className="custom-grid"
      />
    );
    expect(inlineHtml).toContain('role="region"');
    expect(inlineHtml).toContain('class="card_grid custom-grid"');
    expect(inlineHtml).toContain('aria-label="Starter Deck"');
    expect(inlineHtml).toContain('data-testid="card-grid"');
    expect(inlineHtml).toContain('data-testid="card-grid-header"');
    expect(inlineHtml).toContain('data-testid="card-grid-count"');
    expect(inlineHtml).toContain('data-fullscreen="false"');
    expect(inlineHtml).toContain('Starter Deck');
    expect(inlineHtml).toContain('data-fixed-cols="true"');
    expect(inlineHtml).toContain('tabindex="0"');
    expect(inlineHtml).toContain('tabindex="-1"');
    expect(inlineHtml).toContain('data-selectable="true"');
    expect(inlineHtml).toContain('data-selectable="false"');
    expect(inlineHtml).toContain('data-testid="card-grid-flip-c1"');
    expect(inlineHtml).toContain('data-testid="card-grid-flip-c2"');

    const fsHtml = renderToStaticMarkup(
      <CardGrid cards={DECK_CARDS} defaultFullscreen={true} />
    );
    expect(fsHtml).toContain('class="card_grid"');
    expect(fsHtml).toContain('aria-label="Deck card gallery"');
    expect(fsHtml).toContain('role="dialog"');
    expect(fsHtml).toContain('aria-modal="true"');
    expect(fsHtml).toContain('data-fullscreen="true"');
    expect(fsHtml).toContain('data-testid="card-grid-header"');
    expect(fsHtml).toContain(
      'data-testid="card-grid-count" class="card_grid_count">2<'
    );
    expect(fsHtml).not.toContain('card_grid_title"');

    const customAriaHtml = renderToStaticMarkup(
      <CardGrid cards={DECK_CARDS} ariaLabel="My Gallery" title="Deck" />
    );
    expect(customAriaHtml).toContain('aria-label="My Gallery"');

    const emptyHtml = renderToStaticMarkup(
      <CardGrid cards={[]} allowFullscreen={false} locale="fr" />
    );
    expect(emptyHtml).not.toContain('card-grid-header');
    expect(emptyHtml).toContain('data-testid="card-grid-empty"');
    expect(emptyHtml).toContain('Aucune carte à afficher');

    const headlessCardsHtml = renderToStaticMarkup(
      <CardGrid cards={DECK_CARDS} allowFullscreen={false} />
    );
    expect(headlessCardsHtml).not.toContain('card-grid-header');
    expect(headlessCardsHtml).toContain('data-testid="card-grid-card-c1"');

    const titleOnlyHtml = renderToStaticMarkup(
      <CardGrid cards={DECK_CARDS} title="No FS" allowFullscreen={false} />
    );
    expect(titleOnlyHtml).toContain('No FS');
    expect(titleOnlyHtml).toContain(
      'data-testid="card-grid-count" class="card_grid_count">2<'
    );
    expect(titleOnlyHtml).not.toContain('card-grid-fullscreen-toggle');

    const flippedHtml = renderToStaticMarkup(
      <CardGrid
        cards={[
          {
            ...DECK_CARDS[0]!,
            defaultFlipped: true,
          },
        ]}
      />
    );
    expect(flippedHtml).toContain('data-flipped="true"');
  });

  it('wires fullscreen toggle, Escape close, column ref sync, and selectable cell handlers', () => {
    const onFullscreenChange = vi.fn();
    const onCardSelect = vi.fn();
    const inlineRun = runGridWithState(
      {
        cards: DECK_CARDS,
        columns: 4,
        onFullscreenChange,
        onCardSelect,
      },
      false
    );

    const list = findTreeNode(
      inlineRun.tree,
      (p) => p['data-testid'] === 'card-grid-list'
    )!;
    const vars = new Map<string, string>();
    const host: CardGridHost = {
      style: { setProperty: (k, v) => void vars.set(k, v) },
    };
    (list.ref as (el: CardGridHost) => void)(host);
    expect(vars.get('--cg-cols')).toBe('4');

    const fsBtn = findTreeNode(
      inlineRun.tree,
      (p) => p['data-testid'] === 'card-grid-fullscreen-toggle'
    )!;
    (fsBtn.onClick as () => void)();
    expect(inlineRun.setInnerFs).toHaveBeenCalledWith(true);
    expect(onFullscreenChange).toHaveBeenCalledWith(true);

    const cell = findTreeNode(
      inlineRun.tree,
      (p) => p['data-testid'] === 'card-grid-card-c1'
    )!;
    (cell.onClick as () => void)();
    (cell.onKeyDown as (ev: { key: string }) => void)({ key: 'Enter' });
    expect(onCardSelect).toHaveBeenCalledTimes(2);
    expect(onCardSelect).toHaveBeenCalledWith('c1');

    const fsRun = runGridWithState(
      { cards: DECK_CARDS, onFullscreenChange },
      true
    );
    const fsList = findTreeNode(
      fsRun.tree,
      (p) => p['data-testid'] === 'card-grid-list'
    )!;
    (fsList.onKeyDown as (ev: { key: string }) => void)({ key: 'Escape' });
    expect(fsRun.setInnerFs).toHaveBeenCalledWith(false);
    expect(onFullscreenChange).toHaveBeenLastCalledWith(false);
  });
});
