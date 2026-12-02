import { isValidElement, type ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { EditableFieldActions } from '../../src/components/atoms/editable-field-actions.tsx';

describe('EditableFieldActions Atom', () => {
  it('renders null when not editable, pencil in read mode, and confirm/cancel in edit mode', () => {
    const noop = () => undefined;
    expect(
      EditableFieldActions({
        editing: false,
        canEdit: false,
        testId: 'a',
        onEnterEdit: noop,
        onConfirm: noop,
        onCancel: noop,
      })
    ).toBeNull();

    const readHtml = renderToStaticMarkup(
      <EditableFieldActions
        editing={false}
        canEdit
        testId="a"
        onEnterEdit={noop}
        onConfirm={noop}
        onCancel={noop}
      />
    );
    expect(readHtml).toContain('data-testid="a-edit-btn"');
    expect(readHtml).toContain('aria-label="Edit field"');

    const editTree = EditableFieldActions({
      editing: true,
      canEdit: true,
      testId: 'a',
      locale: 'fr',
      onEnterEdit: noop,
      onConfirm: noop,
      onCancel: noop,
    }) as ReactElement<{
      readonly children: readonly ReactElement<Record<string, unknown>>[];
    }>;
    expect(isValidElement(editTree)).toBe(true);
    const confirmProps = editTree.props.children[0]?.props;
    expect(confirmProps?.['aria-label']).toBe('Enregistrer les modifications');
    const prevent = vi.fn();
    (confirmProps?.onMouseDown as (e: { preventDefault: () => void }) => void)({
      preventDefault: prevent,
    });
    expect(prevent).toHaveBeenCalledTimes(1);
  });
});
