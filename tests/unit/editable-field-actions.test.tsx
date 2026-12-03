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
    expect(readHtml).toContain('m3e-button');
    expect(readHtml).toContain('data-testid="a-edit-btn"');
    expect(readHtml).toContain('aria-label="Edit field"');
    expect(readHtml).toContain('class="etf_action_btn etf_edit_btn"');

    const readTree = EditableFieldActions({
      editing: false,
      canEdit: true,
      testId: 'a',
      onEnterEdit: noop,
      onConfirm: noop,
      onCancel: noop,
    }) as ReactElement<{
      readonly children: ReactElement<Record<string, unknown>>;
    }>;
    const readBtnProps = readTree.props.children.props;
    expect(readBtnProps.variant).toBe('text');
    expect(readBtnProps.size).toBe('extra-small');
    expect(readBtnProps.className).toBe('etf_action_btn etf_edit_btn');
    const readIcon = readBtnProps.children as ReactElement<{
      readonly name: string;
    }>;
    expect(readIcon.props.name).toBe('edit_square');
  });

  it('renders confirm and cancel buttons in edit mode with localized labels and preventBlur', () => {
    const noop = () => undefined;
    const onConfirm = vi.fn();
    const onCancel = vi.fn();
    const onBlur = vi.fn();
    const editTree = EditableFieldActions({
      editing: true,
      canEdit: true,
      testId: 'a',
      locale: 'fr',
      onEnterEdit: noop,
      onConfirm,
      onCancel,
      onBlur,
    }) as ReactElement<{
      readonly children: readonly ReactElement<Record<string, unknown>>[];
    }>;
    expect(isValidElement(editTree)).toBe(true);
    const confirmProps = editTree.props.children[0].props;
    expect(confirmProps.variant).toBe('tonal');
    expect(confirmProps.size).toBe('extra-small');
    expect(confirmProps.className).toBe('etf_action_btn etf_confirm_btn');
    expect(confirmProps['data-testid']).toBe('a-confirm-btn');
    expect(confirmProps['aria-label']).toBe('Enregistrer les modifications');
    const confirmIcon = confirmProps.children as ReactElement<{
      readonly name: string;
    }>;
    expect(confirmIcon.props.name).toBe('check');
    const prevent = vi.fn();
    (confirmProps.onMouseDown as (e: { preventDefault: () => void }) => void)({
      preventDefault: prevent,
    });
    expect(prevent).toHaveBeenCalledTimes(1);
    (confirmProps.onClick as () => void)();
    expect(onConfirm).toHaveBeenCalledTimes(1);
    (confirmProps.onBlur as (e: Record<string, unknown>) => void)({});
    expect(onBlur).toHaveBeenCalledTimes(1);

    const cancelProps = editTree.props.children[1].props;
    expect(cancelProps.variant).toBe('text');
    expect(cancelProps.size).toBe('extra-small');
    expect(cancelProps.className).toBe('etf_action_btn etf_cancel_btn');
    expect(cancelProps['data-testid']).toBe('a-cancel-btn');
    expect(cancelProps['aria-label']).toBe('Annuler la modification');
    const cancelIcon = cancelProps.children as ReactElement<{
      readonly name: string;
    }>;
    expect(cancelIcon.props.name).toBe('close');
    (cancelProps.onClick as () => void)();
    expect(onCancel).toHaveBeenCalledTimes(1);
    (cancelProps.onBlur as (e: Record<string, unknown>) => void)({});
    expect(onBlur).toHaveBeenCalledTimes(2);
    (cancelProps.onMouseDown as (e: { preventDefault: () => void }) => void)({
      preventDefault: prevent,
    });
    expect(prevent).toHaveBeenCalledTimes(2);
  });
});
