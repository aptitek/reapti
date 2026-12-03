import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { AvatarOverflowCard } from '../../src/components/molecules/avatar-overflow-card.tsx';
import type { AvatarItem } from '../../src/theme/avatar-state.ts';
import { findTreeNode } from './react-tree-helper.ts';

const ITEMS: readonly AvatarItem[] = [
  {
    id: 'a',
    name: 'Claire Moreau',
    subtitle: 'Design',
    href: '#claire',
    target: '_blank',
  },
  { id: 'b', name: 'Lucas Bernard', subtitle: 'Frontend' },
  { id: 'c', name: 'Nadia Benali', shape: 'flower', tone: 'tertiary' },
];

describe('AvatarOverflowCard Molecule', () => {
  it('returns null when closed', () => {
    expect(
      AvatarOverflowCard({
        items: ITEMS,
        open: false,
        cardId: 'card-closed',
        onClose: () => undefined,
      })
    ).toBeNull();
  });

  it('renders open card with localized title, rows, link rel, and extra members footer', () => {
    const html = renderToStaticMarkup(
      <AvatarOverflowCard
        items={ITEMS}
        open={true}
        cardId="card-open"
        extraCount={12}
        align="center"
        layout="grid"
        locale="fr"
        testId="team-card"
        onClose={() => undefined}
      />
    );
    expect(html).toContain('id="card-open"');
    expect(html).toContain('role="dialog"');
    expect(html).toContain('aria-label="Tous les membres"');
    expect(html).toContain('data-align="center"');
    expect(html).toContain('data-layout="grid"');
    expect(html).toContain('Claire Moreau');
    expect(html).toContain('Design');
    expect(html).toContain('href="#claire"');
    expect(html).toContain('rel="noopener noreferrer"');
    expect(html).toContain('data-testid="team-card-extra"');
    expect(html).toContain('data-testid="team-card-item-a"');
    expect(html).toContain('data-testid="team-card-avatar-a"');
    expect(html).toContain('data-shape="flower"');
    expect(html).toContain('data-tone="tertiary"');
    expect(html).toContain('data-shape="circle"');
    expect(html).toContain('data-tone="primary"');
    expect(html).toContain('+12 autres membres');
    expect(html).toContain('aria-label="Fermer la liste des membres"');
  });

  it('fires onClose, item.onSelect, and onItemSelect for link and action button rows', () => {
    const onClose = vi.fn();
    const onItemSelect = vi.fn();
    const linkSelect = vi.fn();
    const btnSelect = vi.fn();
    const items: readonly AvatarItem[] = [
      { id: 'lnk', name: 'Link User', href: '#lnk', onSelect: linkSelect },
      { id: 'btn', name: 'Btn User', onSelect: btnSelect },
    ];
    const tree = AvatarOverflowCard({
      items,
      open: true,
      cardId: 'card-act',
      title: 'Team roster',
      testId: 'act-card',
      onClose,
      onItemSelect,
    });
    const closeBtn = findTreeNode(
      tree,
      (p) => p['data-testid'] === 'act-card-close'
    );
    (closeBtn?.onClick as () => void)();
    expect(onClose).toHaveBeenCalledTimes(1);

    const linkEl = findTreeNode(
      tree,
      (p) => p.className === 'avatar_overflow_link'
    );
    (linkEl?.onClick as () => void)();
    expect(linkSelect).toHaveBeenCalledTimes(1);
    expect(onItemSelect).toHaveBeenCalledWith(items[0]);

    const actionEl = findTreeNode(
      tree,
      (p) => p.className === 'avatar_overflow_action'
    );
    (actionEl?.onClick as () => void)();
    expect(btnSelect).toHaveBeenCalledTimes(1);
    expect(onItemSelect).toHaveBeenCalledWith(items[1]);

    // Single-callback & non-interactive rows + extraCount === 0 omits footer
    const soloItemCb = vi.fn();
    const soloStackCb = vi.fn();
    const htmlZero = renderToStaticMarkup(
      <AvatarOverflowCard
        items={[
          { id: 's1', name: 'Solo Item', onSelect: soloItemCb },
          { id: 's2', name: 'Static Row' },
        ]}
        open={true}
        cardId="card-zero"
        extraCount={0}
        onClose={() => undefined}
      />
    );
    expect(htmlZero).not.toContain('avatar-overflow-card-extra');
    expect(htmlZero).toContain('avatar_overflow_action');
    expect(htmlZero).toContain('type="button"');
    expect(htmlZero).toContain('avatar_overflow_static');
    expect(htmlZero).toContain('avatar_overflow_row');

    const soloItemTree = AvatarOverflowCard({
      items: [{ id: 's1', name: 'Solo Item', onSelect: soloItemCb }],
      open: true,
      cardId: 'card-s1',
      onClose: () => undefined,
    });
    const soloItemBtn = findTreeNode(
      soloItemTree,
      (p) => p.className === 'avatar_overflow_action'
    );
    (soloItemBtn?.onClick as () => void)();
    expect(soloItemCb).toHaveBeenCalledTimes(1);

    const soloTree = AvatarOverflowCard({
      items: [{ id: 's3', name: 'Stack Only' }],
      open: true,
      cardId: 'card-s3',
      onClose: () => undefined,
      onItemSelect: soloStackCb,
    });
    const soloBtn = findTreeNode(
      soloTree,
      (p) => p.className === 'avatar_overflow_action'
    );
    (soloBtn?.onClick as () => void)();
    expect(soloStackCb).toHaveBeenCalledTimes(1);
  });
});
