import { describe, expect, it } from 'vitest';
import {
  AVATAR_SHAPES,
  type AvatarItem,
  avatarState,
} from '../../src/theme/avatar-state.ts';

const ITEMS: readonly AvatarItem[] = [
  { id: '1', name: 'Ada Lovelace' },
  { id: '2', name: 'Alan Turing' },
  { id: '3', name: 'Grace Hopper' },
  { id: '4', name: 'Linus Torvalds' },
  { id: '5', name: 'Margaret Hamilton' },
];

describe('avatarState pure helpers', () => {
  it('exposes all 35 Material Design 3 shapes uniquely', () => {
    expect(AVATAR_SHAPES).toHaveLength(35);
    expect(new Set(AVATAR_SHAPES).size).toBe(35);
    expect(AVATAR_SHAPES).toContain('circle');
    expect(AVATAR_SHAPES).toContain('7-sided-cookie');
    expect(AVATAR_SHAPES).toContain('flower');
    expect(AVATAR_SHAPES).toContain('very-sunny');
  });

  it('resolves initials from custom initials, single-word, multi-word, and empty names', () => {
    expect(avatarState.resolveInitials('Ada Lovelace', '  xy z ')).toBe('XY');
    expect(avatarState.resolveInitials('Ada Lovelace', '   ')).toBe('AL');
    expect(avatarState.resolveInitials('Ada Mary Lovelace')).toBe('AL');
    expect(avatarState.resolveInitials('  Cher  ')).toBe('CH');
    expect(avatarState.resolveInitials('   ')).toBe('');
    expect(avatarState.resolveInitials(undefined, undefined)).toBe('');
  });

  it('resolves display mode in priority order: image -> initials -> icon', () => {
    expect(avatarState.resolveDisplayMode('https://img/a.png', 'AL')).toBe(
      'image'
    );
    expect(avatarState.resolveDisplayMode('   ', 'AL')).toBe('initials');
    expect(avatarState.resolveDisplayMode('', '')).toBe('icon');
    expect(avatarState.resolveDisplayMode(undefined, undefined)).toBe('icon');
  });

  it('resolves safe link rel attributes', () => {
    expect(avatarState.resolveLinkRel('_blank', 'external')).toBe('external');
    expect(avatarState.resolveLinkRel('_blank', '   ')).toBe(
      'noopener noreferrer'
    );
    expect(avatarState.resolveLinkRel('_self', undefined)).toBeUndefined();
    expect(avatarState.resolveLinkRel(undefined, undefined)).toBeUndefined();
  });

  it('formats overflow counts and extra labels', () => {
    expect(avatarState.formatOverflowCount(0)).toBe('+0');
    expect(avatarState.formatOverflowCount(1)).toBe('+1');
    expect(avatarState.formatOverflowCount(98)).toBe('+98');
    expect(avatarState.formatOverflowCount(99)).toBe('+99');
    expect(avatarState.formatOverflowCount(100)).toBe('+99');
    expect(avatarState.formatOverflowCount(420)).toBe('+99');
    expect(avatarState.formatExtraLabel(12, 'more members')).toBe(
      '+12 more members'
    );
  });

  it('resolves accessible avatar labels with initials prefix only when interactive in initials mode', () => {
    expect(
      avatarState.resolveAccessibleLabel({
        base: 'Ada Lovelace',
        initials: 'AL',
        mode: 'initials',
        isInteractive: true,
      })
    ).toBe('AL - Ada Lovelace');
    expect(
      avatarState.resolveAccessibleLabel({
        base: 'Ada Lovelace',
        initials: 'AL',
        mode: 'initials',
        isInteractive: false,
      })
    ).toBe('Ada Lovelace');
    expect(
      avatarState.resolveAccessibleLabel({
        base: 'Ada Lovelace',
        initials: 'AL',
        mode: 'image',
        isInteractive: true,
      })
    ).toBe('Ada Lovelace');
  });

  it('partitions stack items, handles totalCount extra items, and clamps negative limits', () => {
    const basic = avatarState.partitionStack(ITEMS, 3);
    expect(basic.visible.map((i) => i.id)).toEqual(['1', '2', '3']);
    expect(basic.hidden.map((i) => i.id)).toEqual(['4', '5']);
    expect(basic.overflowCount).toBe(2);
    expect(basic.extraCount).toBe(0);
    expect(avatarState.resolveOverflowCardItems(basic)).toEqual(basic.hidden);

    const withTotal = avatarState.partitionStack(ITEMS.slice(0, 3), 3, 12);
    expect(withTotal.visible).toHaveLength(3);
    expect(withTotal.hidden).toHaveLength(0);
    expect(withTotal.overflowCount).toBe(9);
    expect(withTotal.extraCount).toBe(9);
    expect(avatarState.resolveOverflowCardItems(withTotal)).toEqual(
      withTotal.visible
    );

    const negative = avatarState.partitionStack(ITEMS, -2);
    expect(negative.visible).toHaveLength(0);
    expect(negative.hidden).toHaveLength(5);
    expect(negative.overflowCount).toBe(5);

    const noOverflow = avatarState.partitionStack(ITEMS.slice(0, 2), 4, 1);
    expect(noOverflow.overflowCount).toBe(0);
    expect(noOverflow.extraCount).toBe(0);
  });

  it('detects Escape key cleanly', () => {
    expect(avatarState.isEscapeKey('Escape')).toBe(true);
    expect(avatarState.isEscapeKey('Enter')).toBe(false);
  });
});
