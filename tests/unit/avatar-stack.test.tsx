import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { AvatarStack } from '../../src/components/organisms/avatar-stack.tsx';
import type {
  AvatarItem,
  AvatarStackProps,
} from '../../src/theme/avatar-state.ts';
import { findTreeNode } from './react-tree-helper.ts';

const MEMBERS: readonly AvatarItem[] = [
  { id: '1', name: 'Ada Lovelace', shape: '7-sided-cookie', href: '#ada' },
  { id: '2', name: 'Alan Turing', tone: 'secondary' },
  { id: '3', name: 'Grace Hopper', tone: 'tertiary' },
  { id: '4', name: 'Margaret Hamilton' },
  { id: '5', name: 'Linus Torvalds', subtitle: 'Kernel' },
];

function renderStackWithState(props: AvatarStackProps, openState: boolean) {
  const setOpen = vi.fn();
  const idSpy = vi.spyOn(React, 'useId').mockReturnValue('stack-card-id');
  const stateSpy = vi
    .spyOn(React, 'useState')
    .mockReturnValue([openState, setOpen]);
  try {
    return { tree: AvatarStack(props), setOpen };
  } finally {
    stateSpy.mockRestore();
    idSpy.mockRestore();
  }
}

describe('AvatarStack Organism', () => {
  it('renders compact overlapping visible avatars, hover tooltips, and +N overflow badge', () => {
    const html = renderToStaticMarkup(
      <AvatarStack
        items={MEMBERS}
        maxVisible={3}
        shape="circle"
        size="sm"
        overlap="tight"
        className="compact_team"
      />
    );
    expect(html).toContain('class="avatar_stack compact_team"');
    expect(html).toContain('role="group"');
    expect(html).toContain('aria-label="Avatar stack"');
    expect(html).toContain('data-size="sm"');
    expect(html).toContain('data-overlap="tight"');
    expect(html).toContain('data-count="5"');
    expect(html).toContain('data-open="false"');
    expect(html).toContain('data-testid="avatar-stack-slot-1"');
    expect(html).toContain('data-testid="avatar-stack-slot-3"');
    expect(html).not.toContain('data-testid="avatar-stack-slot-4"');
    expect(html).toContain('data-testid="avatar-stack-overflow"');
    expect(html).toContain('>+2<');
    expect(html).not.toContain('data-testid="avatar-stack-card"');
  });

  it('omits overflow badge and card when all items fit within maxVisible', () => {
    const html = renderToStaticMarkup(
      <AvatarStack
        items={MEMBERS.slice(0, 2)}
        maxVisible={4}
        defaultOverflowOpen={true}
        locale="fr"
        ariaLabel="Équipe projet"
      />
    );
    expect(html).toContain('class="avatar_stack"');
    expect(html).toContain('aria-label="Équipe projet"');
    expect(html).not.toContain('avatar_stack_overflow_slot');
    expect(html).not.toContain('avatar_overflow_card');
  });

  it('renders open overflow card by default and supports totalCount footer', () => {
    const html = renderToStaticMarkup(
      <AvatarStack
        items={MEMBERS.slice(0, 3)}
        maxVisible={3}
        totalCount={20}
        defaultOverflowOpen={true}
        overflowTitle="Project contributors"
        testId="proj"
      />
    );
    expect(html).toContain('data-open="true"');
    expect(html).toContain('data-testid="proj-card"');
    expect(html).toContain('Project contributors');
    expect(html).toContain('+17 more members');
  });

  it('toggles overflow card, closes on Escape or close button, and invokes item select callbacks', () => {
    const onOverflowToggle = vi.fn();
    const onItemSelect = vi.fn();
    const itemSelect = vi.fn();
    const items: readonly AvatarItem[] = [
      { id: '1', name: 'Ada Lovelace', onSelect: itemSelect },
      { id: '2', name: 'Alan Turing' },
      { id: '3', name: 'Grace Hopper' },
    ];

    const closed = renderStackWithState(
      { items, maxVisible: 2, onOverflowToggle, onItemSelect },
      false
    );
    const badge = findTreeNode(
      closed.tree,
      (p) => p.testId === 'avatar-stack-overflow'
    );
    expect(badge?.ariaLabel).toBe('Show remaining members (+1)');
    expect(badge?.tone).toBe('inverse');
    (badge?.onSelect as () => void)();
    expect(closed.setOpen).toHaveBeenCalledWith(true);
    expect(onOverflowToggle).toHaveBeenCalledWith(true);

    const firstAvatar = findTreeNode(
      closed.tree,
      (p) => p.testId === 'avatar-stack-avatar-1'
    );
    (firstAvatar?.onSelect as () => void)();
    expect(itemSelect).toHaveBeenCalledTimes(1);
    expect(onItemSelect).toHaveBeenCalledWith(items[0]);

    // Pressing Escape when closed does nothing
    (badge?.onKeyDown as (e: { key: string }) => void)({
      key: 'Escape',
    });
    expect(closed.setOpen).toHaveBeenCalledTimes(1);
  });

  it('closes open overflow card on Escape or close button and handles omitted onOverflowToggle', () => {
    const onOverflowToggle = vi.fn();
    const items: readonly AvatarItem[] = [
      { id: '1', name: 'Ada Lovelace' },
      { id: '2', name: 'Alan Turing' },
      { id: '3', name: 'Grace Hopper' },
    ];
    const opened = renderStackWithState(
      { items, maxVisible: 2, onOverflowToggle },
      true
    );
    const openBadge = findTreeNode(
      opened.tree,
      (p) => p.testId === 'avatar-stack-overflow'
    );
    expect(openBadge?.tone).toBe('primary');
    const openCard = findTreeNode(
      opened.tree,
      (p) => p.testId === 'avatar-stack-card'
    );
    // Non-Escape key does not close
    (openCard?.onKeyDown as (e: { key: string }) => void)({
      key: 'Enter',
    });
    expect(opened.setOpen).not.toHaveBeenCalled();

    // Escape closes
    (openCard?.onKeyDown as (e: { key: string }) => void)({
      key: 'Escape',
    });
    expect(opened.setOpen).toHaveBeenCalledWith(false);

    // Card onClose closes
    (openCard?.onClose as () => void)();
    expect(opened.setOpen).toHaveBeenCalledTimes(2);
    expect(opened.setOpen).toHaveBeenLastCalledWith(false);

    // Toggling without onOverflowToggle callback does not throw
    const noToggleCb = renderStackWithState({ items, maxVisible: 2 }, false);
    const noToggleBadge = findTreeNode(
      noToggleCb.tree,
      (p) => p.testId === 'avatar-stack-overflow'
    );
    (noToggleBadge?.onSelect as () => void)();
    expect(noToggleCb.setOpen).toHaveBeenCalledWith(true);
  });

  it('supports single-source callbacks and per-item shape/tone overrides', () => {
    const onlyItemCb = vi.fn();
    const onlyItem = renderStackWithState(
      {
        items: [
          {
            id: 'x',
            name: 'Only Item',
            shape: 'flower',
            tone: 'error',
            onSelect: onlyItemCb,
          },
          { id: 'y', name: 'Plain Item' },
        ],
        shape: 'circle',
        tone: 'primary',
      },
      false
    );
    const avX = findTreeNode(
      onlyItem.tree,
      (p) => p.testId === 'avatar-stack-avatar-x'
    );
    const avY = findTreeNode(
      onlyItem.tree,
      (p) => p.testId === 'avatar-stack-avatar-y'
    );
    expect(avX?.shape).toBe('flower');
    expect(avX?.tone).toBe('error');
    expect(avY?.shape).toBe('circle');
    expect(avY?.tone).toBe('primary');
    expect(avY?.onSelect).toBeUndefined();
    (avX?.onSelect as () => void)();
    expect(onlyItemCb).toHaveBeenCalledTimes(1);

    const onlyStackCb = vi.fn();
    const onlyStack = renderStackWithState(
      {
        items: [{ id: 'z', name: 'Stack Only' }],
        onItemSelect: onlyStackCb,
      },
      false
    );
    const avZ = findTreeNode(
      onlyStack.tree,
      (p) => p.testId === 'avatar-stack-avatar-z'
    );
    (avZ?.onSelect as () => void)();
    expect(onlyStackCb).toHaveBeenCalledTimes(1);
  });
});
