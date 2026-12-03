import { renderToStaticMarkup } from 'react-dom/server';
import { pillNavRail } from 'styled-system/recipes';
import { describe, expect, it, vi } from 'vitest';
import {
  PillNavRail,
  type PillNavRailItem,
} from '../../src/components/molecules/pill-nav-rail.tsx';
import { findTreeNode } from './react-tree-helper.ts';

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
  it('defaults to normal expanded M3eNavRail and supports compact mode with hover pills', () => {
    const defaultHtml = renderToStaticMarkup(
      <PillNavRail items={ITEMS} defaultIndex={0} />
    );
    expect(defaultHtml).toContain('data-testid="pill-nav-rail"');
    expect(defaultHtml).toContain('data-testid="pill-nav-rail-item-home"');
    expect(defaultHtml).toContain('data-mode="expanded"');
    expect(defaultHtml).toContain('data-side="left"');
    expect(defaultHtml).toContain('data-selected="false"');
    expect(defaultHtml.match(/data-selected="true"/g)).toHaveLength(1);
    expect(defaultHtml).not.toContain('data-testid="pill-nav-rail-spacer"');
    expect(defaultHtml).not.toContain('data-testid="pill-nav-rail-pill-home"');
    expect(defaultHtml).toContain('home_filled');

    const html = renderToStaticMarkup(
      <PillNavRail items={ITEMS} mode="compact" defaultIndex={0} />
    );
    expect(html).toContain('data-testid="pill-nav-rail"');
    expect(html).toContain('data-mode="compact"');
    expect(html).toContain('data-side="left"');
    expect(html).toContain('data-testid="pill-nav-rail-pill-home"');
    expect(html).toContain('data-testid="pill-nav-rail-pill-courses"');
    expect(html).not.toContain('data-testid="pill-nav-rail-pill-locked"');
    expect(html).not.toContain('>undefined<');
    expect(html.match(/<m3e-badge/g)).toHaveLength(1);
    expect(html).toContain('aria-label="Home"');
    expect(html).toContain('aria-label="All courses"');
    expect(html).toContain('home_filled');
    expect(html).toContain('4');
    expect(html).not.toContain('>Home</m3e-nav-item>');
    expect(html).not.toContain('>Locked</m3e-nav-item>');

    const rightCompact = renderToStaticMarkup(
      <PillNavRail items={ITEMS} mode="compact" side="right" defaultIndex={0} />
    );
    expect(rightCompact).toContain(pillNavRail({ side: 'right' }).pill);
    expect(rightCompact).not.toContain(pillNavRail({ side: 'left' }).pill);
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

  it('supports home slot, arbitrary children, bottom section spacer, and item separators', () => {
    const sectioned: readonly PillNavRailItem[] = [
      { id: 'home', label: 'Home', icon: 'home' },
      { id: 'courses', label: 'Courses', icon: 'school', separator: true },
      {
        id: 'settings',
        label: 'Settings',
        icon: 'settings',
        section: 'bottom',
        separator: true,
      },
    ];
    const html = renderToStaticMarkup(
      <PillNavRail
        items={sectioned}
        home="AppLogo"
        header="Top"
        footer="Bottom"
        dataTestId="sec-rail"
      >
        ToggleControl
      </PillNavRail>
    );
    expect(html).toContain('data-testid="sec-rail-home"');
    expect(html).toContain('AppLogo');
    expect(html).toContain('data-testid="sec-rail-sep-courses"');
    expect(html).toContain('role="separator"');
    expect(html).toContain(pillNavRail().divider);
    expect(html).toContain('data-testid="sec-rail-spacer"');
    expect(html).toContain(pillNavRail().spacer);
    expect(html).toContain('data-testid="sec-rail-sep-settings"');
    expect(html).toContain('data-testid="sec-rail-children"');
    expect(html).toContain('ToggleControl');
    expect(html.indexOf('sec-rail-item-courses')).toBeLessThan(
      html.indexOf('sec-rail-spacer')
    );
    expect(html.indexOf('sec-rail-spacer')).toBeLessThan(
      html.indexOf('sec-rail-item-settings')
    );

    const zeroBadgeHtml = renderToStaticMarkup(
      <PillNavRail
        items={[{ id: 'inbox', label: 'Inbox', icon: 'mail', badge: 0 }]}
        mode="compact"
      />
    );
    expect(zeroBadgeHtml).toContain('<m3e-badge>0</m3e-badge>');
  });

  it('invokes onSelect for enabled items and ignores disabled items', () => {
    const onSelect = vi.fn();
    const tree = PillNavRail({ items: ITEMS, mode: 'compact', onSelect });
    const homeItem = findTreeNode(
      tree,
      (p) => p['aria-label'] === 'Home' && typeof p.onClick === 'function'
    );
    expect(homeItem?.orientation).toBe('horizontal');
    const lockedItem = findTreeNode(
      tree,
      (p) => p['aria-label'] === 'Locked' && typeof p.onClick === 'function'
    );
    (homeItem?.onClick as () => void)();
    (lockedItem?.onClick as () => void)();
    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(onSelect).toHaveBeenCalledWith(0, ITEMS[0]);

    const noHandlerTree = PillNavRail({ items: ITEMS });
    const firstItem = findTreeNode(
      noHandlerTree,
      (p) => p['aria-label'] === 'Home' && typeof p.onClick === 'function'
    );
    expect(() => (firstItem?.onClick as () => void)()).not.toThrow();
  });
});
