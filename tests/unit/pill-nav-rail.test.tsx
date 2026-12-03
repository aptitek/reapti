import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import {
  PillNavRail,
  type PillNavRailItem,
} from '../../src/components/molecules/pill-nav-rail.tsx';

const ITEMS: readonly PillNavRailItem[] = [
  { id: 'home', label: 'Home', icon: 'home', selectedIcon: 'home_filled' },
  {
    id: 'courses',
    label: 'Courses',
    icon: 'school',
    badge: 4,
    ariaLabel: 'All courses',
  },
  { id: 'locked', label: 'Locked', disabled: true },
];

describe('PillNavRail Molecule', () => {
  it('renders native M3eNavRail with expandable hover pills in compact mode', () => {
    const html = renderToStaticMarkup(
      <PillNavRail items={ITEMS} defaultIndex={0} />
    );
    expect(html).toContain('data-testid="pill-nav-rail"');
    expect(html).toContain('data-mode="compact"');
    expect(html).toContain('data-side="left"');
    expect(html).toContain('data-testid="pill-nav-rail-pill-home"');
    expect(html).toContain('data-testid="pill-nav-rail-pill-courses"');
    expect(html).not.toContain('data-testid="pill-nav-rail-pill-locked"');
    expect(html).toContain('home_filled');
    expect(html).toContain('4');
  });

  it('supports expanded mode, right side, selectedId, selectedIndex, header/footer slots, and French locale', () => {
    const html = renderToStaticMarkup(
      <PillNavRail
        items={ITEMS}
        mode="expanded"
        side="right"
        selectedId="courses"
        locale="fr"
        header="Top"
        footer="Bottom"
        dataTestId="custom-rail"
      />
    );
    expect(html).toContain('data-mode="expanded"');
    expect(html).toContain('data-side="right"');
    expect(html).toContain('Navigation principale');
    expect(html).toContain('data-testid="custom-rail-header"');
    expect(html).toContain('data-testid="custom-rail-footer"');
    expect(html).not.toContain('custom-rail-pill-');

    const byIdxHtml = renderToStaticMarkup(
      <PillNavRail items={ITEMS} selectedIndex={1} ariaLabel="Main rail" />
    );
    expect(byIdxHtml).toContain('aria-label="Main rail"');

    const missingIdHtml = renderToStaticMarkup(
      <PillNavRail items={ITEMS} selectedId="nonexistent" />
    );
    expect(missingIdHtml).toContain('data-selected="true"');
  });

  it('invokes onSelect for enabled items and ignores disabled items', () => {
    const readEntries = (tree: ReturnType<typeof PillNavRail>) => {
      const rail = (tree.props as { children: unknown[] }).children[1] as {
        props: {
          children: {
            props: { children: [{ props: { onClick: () => void } }] };
          }[];
        };
      };
      return rail.props.children;
    };

    const onSelect = vi.fn();
    const entries = readEntries(PillNavRail({ items: ITEMS, onSelect }));
    entries[0].props.children[0].props.onClick();
    entries[2].props.children[0].props.onClick();
    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(onSelect).toHaveBeenCalledWith(0, ITEMS[0]);

    const noHandlerEntries = readEntries(PillNavRail({ items: ITEMS }));
    expect(() =>
      noHandlerEntries[0].props.children[0].props.onClick()
    ).not.toThrow();
  });
});
