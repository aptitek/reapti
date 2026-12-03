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
});
