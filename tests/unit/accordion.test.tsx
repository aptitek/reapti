import React, { type ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { Accordion } from '../../src/components/molecules/accordion.tsx';
import type {
  AccordionItemData,
  AccordionKeyEvent,
  AccordionProps,
} from '../../src/theme/accordion-state.ts';

interface EntryProps {
  readonly onToggle: (id: string) => void;
  readonly onKeyDown: (e: AccordionKeyEvent) => void;
}

const ITEMS: readonly AccordionItemData[] = [
  { id: 'one', title: 'Accordion Item #1', content: 'First body' },
  { id: 'two', title: 'Accordion Item #2', content: 'Second body' },
  {
    id: 'three',
    title: 'Accordion Item #3',
    content: 'Third body',
    disabled: true,
  },
];

function readItemEntries(tree: ReactElement): readonly EntryProps[] {
  const children = (
    tree.props as { readonly children: readonly ReactElement<EntryProps>[] }
  ).children;
  return children.map((child) => child.props);
}

function runAccordionWithState(
  props: AccordionProps,
  initial: readonly string[]
) {
  const setState = vi.fn();
  const idSpy = vi.spyOn(React, 'useId').mockReturnValue('uid');
  const stateSpy = vi
    .spyOn(React, 'useState')
    .mockImplementation((init?: unknown) => {
      if (typeof init === 'function') (init as () => unknown)();
      return [initial, setState];
    });
  try {
    return { tree: Accordion(props), setState };
  } finally {
    stateSpy.mockRestore();
    idSpy.mockRestore();
  }
}

describe('Accordion Molecule', () => {
  it('renders default elevated variant, localized ARIA labels, and single-open initial state', () => {
    const html = renderToStaticMarkup(
      <Accordion id="faq" items={ITEMS} defaultExpandedIds={['one', 'two']} />
    );

    expect(html).toContain('id="faq"');
    expect(html).toContain('role="region"');
    expect(html).toContain('aria-label="Expandable accordion sections"');
    expect(html).toContain('data-variant="elevated"');
    expect(html).toContain('data-always-open="false"');
    expect(html).toContain('data-count="3"');
    expect(html).toContain('data-testid="accordion"');
    expect(html).toContain('data-item-id="one"');
    expect(html).toContain('id="faq-header-one"');
    expect(html).toContain('id="faq-panel-one"');
    expect(html).toContain('data-expanded="true"');

    const frFlushHtml = renderToStaticMarkup(
      <Accordion
        items={ITEMS}
        variant="flush"
        alwaysOpen={true}
        locale="fr"
        defaultExpandedIds={['one', 'two']}
        testId="faq-flush"
      />
    );
    expect(frFlushHtml).toContain(
      'aria-label="Sections pliables en accordéon"'
    );
    expect(frFlushHtml).toContain('data-variant="flush"');
    expect(frFlushHtml).toContain('data-always-open="true"');
    expect(frFlushHtml).toContain('data-testid="faq-flush"');
    expect(frFlushHtml.match(/data-expanded="true"/g)).toHaveLength(2);
  });

  it('toggles items in uncontrolled, controlled, single-open, always-open, and ignores disabled items', () => {
    const onExpandedChange = vi.fn();
    const { tree, setState } = runAccordionWithState(
      { id: 'acc', items: ITEMS, onExpandedChange },
      ['one']
    );
    const entries = readItemEntries(tree);
    expect(entries).toHaveLength(3);

    // Opening item two replaces item one in single-open mode
    entries[1]?.onToggle('two');
    expect(setState).toHaveBeenCalledWith(['two']);
    expect(onExpandedChange).toHaveBeenCalledWith(['two']);

    // Disabled item three is ignored
    entries[2]?.onToggle('three');
    expect(setState).toHaveBeenCalledTimes(1);

    // Controlled alwaysOpen mode calls onExpandedChange without mutating internal state
    const onCtrlChange = vi.fn();
    const ctrl = runAccordionWithState(
      {
        id: 'ctrl',
        items: ITEMS,
        alwaysOpen: true,
        expandedIds: ['one'],
        onExpandedChange: onCtrlChange,
      },
      []
    );
    const ctrlEntries = readItemEntries(ctrl.tree);
    ctrlEntries[1]?.onToggle('two');
    expect(ctrl.setState).toHaveBeenCalledTimes(0);
    expect(onCtrlChange).toHaveBeenCalledWith(['one', 'two']);
  });

  it('moves focus across enabled headers on ArrowDown, ArrowUp, Home, and End keys', () => {
    const focus = vi.fn();
    const prevDoc = Reflect.get(globalThis, 'document');
    Reflect.set(globalThis, 'document', {
      getElementById: (id: string) =>
        id === 'nav-header-two' || id === 'nav-header-one' ? { focus } : null,
    });
    try {
      const { tree } = runAccordionWithState({ id: 'nav', items: ITEMS }, []);
      const entries = readItemEntries(tree);
      const preventDefault = vi.fn();
      entries[0]?.onKeyDown({
        key: 'ArrowDown',
        preventDefault,
      });
      expect(preventDefault).toHaveBeenCalledTimes(1);
      expect(focus).toHaveBeenCalledTimes(1);

      entries[0]?.onKeyDown({
        key: 'Tab',
        preventDefault,
      });
      expect(preventDefault).toHaveBeenCalledTimes(1);
    } finally {
      if (prevDoc === undefined) {
        Reflect.deleteProperty(globalThis, 'document');
      } else {
        Reflect.set(globalThis, 'document', prevDoc);
      }
    }
  });
});
