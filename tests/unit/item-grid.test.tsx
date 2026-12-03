import React, { isValidElement, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Box } from 'styled-system/jsx';
import { describe, expect, it, vi } from 'vitest';
import { ItemGrid } from '../../src/components/molecules/item-grid.tsx';
import type {
  ItemGridEntry,
  ItemGridOrientation,
  ItemGridProps,
} from '../../src/theme/item-grid-state.ts';

const ITEMS: readonly ItemGridEntry[] = [
  { id: 'one', label: 'First card', content: <Box>{'Item One'}</Box> },
  { id: 'two', label: 'Second card', content: <Box>{'Item Two'}</Box> },
  { id: 'three', label: 'Third card', content: <Box>{'Item Three'}</Box> },
];

type AnyProps = Record<string, unknown>;

function findNode(
  node: ReactNode,
  pred: (p: AnyProps) => boolean
): AnyProps | null {
  if (!node || typeof node !== 'object') return null;
  if (Array.isArray(node)) {
    for (const child of node) {
      const hit = findNode(child, pred);
      if (hit) return hit;
    }
    return null;
  }
  if (!isValidElement<AnyProps>(node)) return null;
  if (pred(node.props)) return node.props;
  return findNode(node.props.children as ReactNode, pred);
}

function runWithState(
  props: ItemGridProps,
  stateVals: readonly [boolean, ItemGridOrientation]
) {
  let idx = 0;
  const setters = [vi.fn(), vi.fn()];
  const spy = vi.spyOn(React, 'useState').mockImplementation(() => {
    const i = idx;
    idx += 1;
    return [stateVals[i], setters[i]];
  });
  try {
    const tree = ItemGrid(props);
    return {
      tree,
      setCollapsed: setters[0]!,
      setOrient: setters[1]!,
    };
  } finally {
    spy.mockRestore();
  }
}

describe('ItemGrid Molecule', () => {
  it('renders vertical and horizontal modes, tracks, spacing, elevation, and French i18n', () => {
    const html = renderToStaticMarkup(
      <ItemGrid
        id="catalog"
        items={ITEMS}
        orientation="vertical"
        tracks={3}
        title="Courses"
        elevation={2}
        spacing="lg"
        className="custom_grid"
        allowOrientationToggle
        hasMore
        onLoadMore={() => undefined}
      />
    );
    expect(html).toContain('id="catalog"');
    expect(html).toContain('class="ig custom_grid"');
    expect(html).toContain('data-orientation="vertical"');
    expect(html).toContain('data-tracks="3"');
    expect(html).toContain('data-collapsed="false"');
    expect(html).toContain('data-elevation="2"');
    expect(html).toContain('data-spacing="lg"');
    expect(html).toContain('data-loading="false"');
    expect(html).toContain('aria-busy="false"');
    expect(html).not.toContain('data-testid="item-grid-status"');
    expect(html).toContain('data-testid="item-grid"');
    expect(html).toContain('data-testid="item-grid-cell-one"');
    expect(html).toContain('aria-label="Scrollable item grid"');
    expect(html).toContain('Courses');
    expect(html).toContain('Item One');
    expect(html).toContain('data-testid="item-grid-load-more"');
    expect(html).toContain('aria-label="Collapse item grid"');
    expect(html).toContain('aria-label="Switch to horizontal scroll"');
    expect(html).toContain('aria-controls="catalog-viewport"');
    expect(html).toContain('tabindex="0"');

    const horizFrHtml = renderToStaticMarkup(
      <ItemGrid
        items={ITEMS}
        orientation="horizontal"
        tracks={2}
        defaultCollapsed
        allowOrientationToggle
        locale="fr"
        ariaLabel="Grille personnalisée"
        dataTestId="custom-ig"
      />
    );
    expect(horizFrHtml).toContain('class="ig"');
    expect(horizFrHtml).toContain('data-orientation="horizontal"');
    expect(horizFrHtml).toContain('data-tracks="2"');
    expect(horizFrHtml).toContain('data-collapsed="true"');
    expect(horizFrHtml).toContain('aria-label="Grille personnalisée"');
    expect(horizFrHtml).toContain('data-testid="custom-ig"');
    expect(horizFrHtml).toContain('Déplier la grille d’éléments');
    expect(horizFrHtml).toContain('Passer au défilement vertical');
    expect(horizFrHtml).toContain('aria-hidden="true" class="ig_collapse"');
    expect(horizFrHtml).toContain('tabindex="-1"');
    expect(horizFrHtml).not.toContain('data-testid="item-grid-load-more"');

    const headerlessHtml = renderToStaticMarkup(
      <ItemGrid items={ITEMS} collapsible={false} />
    );
    expect(headerlessHtml).not.toContain('class="ig_header"');
  });

  it('renders loading skeletons when empty and when lazy loading', () => {
    const emptyHtml = renderToStaticMarkup(
      <ItemGrid items={[]} tracks={2} locale="en" />
    );
    expect(emptyHtml).toContain('data-loading="true"');
    expect(emptyHtml).toContain('aria-busy="true"');
    expect(emptyHtml).toContain('data-testid="item-grid-status"');
    expect(emptyHtml).toContain('Loading items');
    expect(emptyHtml.match(/data-testid="loading-skeleton"/g)).toHaveLength(4);

    const loadingHtml = renderToStaticMarkup(
      <ItemGrid
        items={ITEMS}
        tracks={3}
        loading
        hasMore
        onLoadMore={() => undefined}
        locale="fr"
      />
    );
    expect(loadingHtml).toContain('Item One');
    expect(loadingHtml).toContain('Chargement des éléments');
    expect(loadingHtml.match(/data-testid="loading-skeleton"/g)).toHaveLength(
      3
    );
    expect(loadingHtml).not.toContain('data-testid="item-grid-load-more"');
  });

  it('wires collapse toggle, orientation toggle, infinite scroll, and sentinel observer', () => {
    const onCollapsed = vi.fn();
    const onOrient = vi.fn();
    const onLoadMore = vi.fn();

    const { tree, setCollapsed, setOrient } = runWithState(
      {
        items: ITEMS,
        orientation: 'vertical',
        tracks: 3,
        allowOrientationToggle: true,
        hasMore: true,
        loadThreshold: 100,
        onCollapsedChange: onCollapsed,
        onOrientationChange: onOrient,
        onLoadMore,
      },
      [false, 'vertical']
    );

    const header = findNode(
      tree,
      (p) => typeof p.onToggleCollapse === 'function'
    )!;
    (header.onToggleCollapse as () => void)();
    expect(setCollapsed).toHaveBeenCalledWith(true);
    expect(onCollapsed).toHaveBeenCalledWith(true);

    (header.onToggleOrientation as () => void)();
    expect(setOrient).toHaveBeenCalledWith('horizontal');
    expect(onOrient).toHaveBeenCalledWith('horizontal');

    const sentinel = findNode(tree, (p) => typeof p.onLoadMore === 'function')!;
    (sentinel.onLoadMore as () => void)();
    expect(onLoadMore).toHaveBeenCalledTimes(1);

    const viewport = findNode(
      tree,
      (p) => p['data-testid'] === 'item-grid-viewport'
    )!;
    (viewport.onScroll as (e: { currentTarget: unknown }) => void)({
      currentTarget: { scrollTop: 50, clientHeight: 200, scrollHeight: 800 },
    });
    expect(onLoadMore).toHaveBeenCalledTimes(1);

    (viewport.onScroll as (e: { currentTarget: unknown }) => void)({
      currentTarget: { scrollTop: 510, clientHeight: 200, scrollHeight: 800 },
    });
    expect(onLoadMore).toHaveBeenCalledTimes(2);

    // Controlled collapsed + no-op scroll when loading
    onLoadMore.mockClear();
    const loadingRun = runWithState(
      {
        items: ITEMS,
        collapsed: true,
        loading: true,
        hasMore: true,
        onLoadMore,
      },
      [false, 'vertical']
    );
    const loadingViewport = findNode(
      loadingRun.tree,
      (p) => p['data-testid'] === 'item-grid-viewport'
    )!;
    (loadingViewport.onScroll as (e: { currentTarget: unknown }) => void)({
      currentTarget: { scrollTop: 700, clientHeight: 200, scrollHeight: 800 },
    });
    expect(onLoadMore).not.toHaveBeenCalled();
  });
});
