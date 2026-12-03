import { describe, expect, it } from 'vitest';
import { selectionState } from '../../../../src/lib/state/selection.ts';

const ITEMS = [{ id: 'a' }, { id: 'b' }, { id: 'c' }] as const;

describe('selectionState', () => {
  it('resolves active index by explicit index, id, or default fallback', () => {
    expect(selectionState.findIndexById(ITEMS, 'b')).toBe(1);
    expect(selectionState.findIndexById(ITEMS, 'missing')).toBe(-1);
    expect(selectionState.findIndexById(ITEMS)).toBe(-1);

    expect(selectionState.resolveActiveIndex(ITEMS)).toBe(0);
    expect(selectionState.resolveActiveIndex(ITEMS, { defaultIndex: 2 })).toBe(
      2
    );
    expect(selectionState.resolveActiveIndex(ITEMS, { selectedId: 'b' })).toBe(
      1
    );
    expect(
      selectionState.resolveActiveIndex(ITEMS, {
        selectedId: 'a',
        defaultIndex: 2,
      })
    ).toBe(0);
    expect(
      selectionState.resolveActiveIndex(ITEMS, {
        selectedId: 'missing',
        defaultIndex: 2,
      })
    ).toBe(2);
    expect(
      selectionState.resolveActiveIndex(ITEMS, {
        selectedIndex: 0,
        selectedId: 'c',
      })
    ).toBe(0);
  });

  it('picks active value when selected and falls back to default value', () => {
    expect(selectionState.pickActiveOption(true, 'filled', 'outlined')).toBe(
      'filled'
    );
    expect(selectionState.pickActiveOption(true, undefined, 'outlined')).toBe(
      'outlined'
    );
    expect(selectionState.pickActiveOption(false, 'filled', 'outlined')).toBe(
      'outlined'
    );
  });

  it('partitions items into top and bottom sections preserving original indices', () => {
    const sectioned: readonly {
      readonly id: string;
      readonly section?: string;
    }[] = [
      { id: 'home' },
      { id: 'courses', section: 'top' },
      { id: 'settings', section: 'bottom' },
      { id: 'help', section: 'bottom' },
    ];

    const result = selectionState.partitionBySection(sectioned);
    expect(result.top).toEqual([
      { item: sectioned[0], idx: 0 },
      { item: sectioned[1], idx: 1 },
    ]);
    expect(result.bottom).toEqual([
      { item: sectioned[2], idx: 2 },
      { item: sectioned[3], idx: 3 },
    ]);
    expect(selectionState.partitionBySection([])).toEqual({
      top: [],
      bottom: [],
    });
  });

  it('resolves rail side, rail mode, and item aria label with defaults', () => {
    expect(selectionState.resolveRailSide('right')).toBe('right');
    expect(selectionState.resolveRailSide('left')).toBe('left');
    expect(selectionState.resolveRailSide('other')).toBe('left');
    expect(selectionState.resolveRailSide(undefined)).toBe('left');

    expect(selectionState.resolveRailMode('compact')).toBe('compact');
    expect(selectionState.resolveRailMode('expanded')).toBe('expanded');
    expect(selectionState.resolveRailMode('other')).toBe('expanded');
    expect(selectionState.resolveRailMode(undefined)).toBe('expanded');

    expect(selectionState.resolveItemAria('Custom Aria', 'Label')).toBe(
      'Custom Aria'
    );
    expect(selectionState.resolveItemAria(undefined, 'Fallback Label')).toBe(
      'Fallback Label'
    );
    expect(selectionState.resolveItemAria(undefined, 42)).toBeUndefined();

    expect(
      selectionState.resolveRailConfig({
        items: ITEMS,
        side: 'right',
        mode: 'compact',
        selectedId: 'b',
        dataTestId: 'custom-rail',
      })
    ).toEqual({
      side: 'right',
      mode: 'compact',
      testId: 'custom-rail',
      active: 1,
      isCompact: true,
    });
    expect(selectionState.resolveRailConfig({ items: ITEMS })).toEqual({
      side: 'left',
      mode: 'expanded',
      testId: 'pill-nav-rail',
      active: 0,
      isCompact: false,
    });
  });
});
