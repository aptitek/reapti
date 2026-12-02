import { describe, expect, it, vi } from 'vitest';
import {
  type AccordionItemData,
  accordionState,
} from '../../src/theme/accordion-state.ts';

const SAMPLE_ITEMS: readonly AccordionItemData[] = [
  { id: 'one', title: 'Item 1', content: 'Body 1' },
  { id: 'two', title: 'Item 2', content: 'Body 2', disabled: true },
  { id: 'three', title: 'Item 3', content: 'Body 3' },
  { id: 'four', title: 'Item 4', content: 'Body 4' },
];

describe('Accordion State & Keyboard Navigation Helpers', () => {
  it('resolves only, first, middle, and last item positions', () => {
    expect(accordionState.resolveItemPosition(0, 1)).toBe('only');
    expect(accordionState.resolveItemPosition(0, 0)).toBe('only');
    expect(accordionState.resolveItemPosition(0, 3)).toBe('first');
    expect(accordionState.resolveItemPosition(-1, 3)).toBe('first');
    expect(accordionState.resolveItemPosition(1, 3)).toBe('middle');
    expect(accordionState.resolveItemPosition(2, 3)).toBe('last');
    expect(accordionState.resolveItemPosition(4, 3)).toBe('last');
  });

  it('normalizes expanded IDs by filtering invalid/disabled items, deduplicating, and respecting alwaysOpen', () => {
    expect(
      accordionState.normalizeExpandedIds(undefined, SAMPLE_ITEMS, false)
    ).toEqual([]);
    expect(accordionState.normalizeExpandedIds([], SAMPLE_ITEMS, true)).toEqual(
      []
    );
    expect(
      accordionState.normalizeExpandedIds(
        ['two', 'missing', 'one', 'three', 'one'],
        SAMPLE_ITEMS,
        false
      )
    ).toEqual(['one']);
    expect(
      accordionState.normalizeExpandedIds(
        ['two', 'missing', 'one', 'three', 'one'],
        SAMPLE_ITEMS,
        true
      )
    ).toEqual(['one', 'three']);
  });

  it('toggles expanded IDs in single-open and always-open modes', () => {
    expect(accordionState.toggleExpandedIds(['one'], 'one', false)).toEqual([]);
    expect(accordionState.toggleExpandedIds(['one'], 'three', false)).toEqual([
      'three',
    ]);
    expect(accordionState.toggleExpandedIds([], 'one', false)).toEqual(['one']);
    expect(accordionState.toggleExpandedIds(['one'], 'three', true)).toEqual([
      'one',
      'three',
    ]);
    expect(
      accordionState.toggleExpandedIds(['one', 'three'], 'one', true)
    ).toEqual(['three']);
  });

  it('resolves adjacent enabled item indices for ArrowDown, ArrowUp, Home, End, and ignores other keys', () => {
    expect(
      accordionState.resolveAdjacentIndex(SAMPLE_ITEMS, 0, 'ArrowDown')
    ).toBe(2);
    expect(
      accordionState.resolveAdjacentIndex(SAMPLE_ITEMS, 2, 'ArrowDown')
    ).toBe(3);
    expect(
      accordionState.resolveAdjacentIndex(SAMPLE_ITEMS, 3, 'ArrowDown')
    ).toBe(0);
    expect(
      accordionState.resolveAdjacentIndex(SAMPLE_ITEMS, 0, 'ArrowUp')
    ).toBe(3);
    expect(
      accordionState.resolveAdjacentIndex(SAMPLE_ITEMS, 2, 'ArrowUp')
    ).toBe(0);
    expect(
      accordionState.resolveAdjacentIndex(SAMPLE_ITEMS, 1, 'ArrowDown')
    ).toBe(0);
    expect(accordionState.resolveAdjacentIndex(SAMPLE_ITEMS, 2, 'Home')).toBe(
      0
    );
    expect(accordionState.resolveAdjacentIndex(SAMPLE_ITEMS, 0, 'End')).toBe(3);
    expect(
      accordionState.resolveAdjacentIndex(SAMPLE_ITEMS, 0, 'Escape')
    ).toBeNull();
    expect(
      accordionState.resolveAdjacentIndex(
        [{ id: 'd', title: 'Disabled', content: 'x', disabled: true }],
        0,
        'ArrowDown'
      )
    ).toBeNull();
  });

  it('builds trigger/panel IDs and safely focuses trigger element when document is available', () => {
    expect(accordionState.resolveTriggerId('faq', 'one')).toBe(
      'faq-header-one'
    );
    expect(accordionState.resolvePanelId('faq', 'one')).toBe('faq-panel-one');

    const prevDoc = Reflect.get(globalThis, 'document');
    try {
      Reflect.deleteProperty(globalThis, 'document');
      accordionState.focusTriggerById('faq-header-one');

      const focus = vi.fn();
      Reflect.set(globalThis, 'document', {
        getElementById: (id: string) =>
          id === 'faq-header-one' ? { focus } : null,
      });
      accordionState.focusTriggerById('faq-header-missing');
      expect(focus).toHaveBeenCalledTimes(0);

      accordionState.focusTriggerById('faq-header-one');
      expect(focus).toHaveBeenCalledTimes(1);
    } finally {
      if (prevDoc === undefined) {
        Reflect.deleteProperty(globalThis, 'document');
      } else {
        Reflect.set(globalThis, 'document', prevDoc);
      }
    }
  });
});
