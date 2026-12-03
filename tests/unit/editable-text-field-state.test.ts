import { describe, expect, it, vi } from 'vitest';
import {
  editableTextFieldState,
  type EditableTextFieldProps,
  type EditableTextFieldState,
} from '../../src/theme/editable-text-field-state.ts';

describe('editableTextFieldState', () => {
  it('resolves affix, validation, ids, initial state, and editability flags', () => {
    expect(editableTextFieldState.resolveAffixConfig({})).toStrictEqual({
      prefix: '',
      separator: '',
      suffix: '',
    });
    expect(
      editableTextFieldState.resolveAffixConfig({
        prefix: 'https://',
        separator: '@',
        suffix: 'aptispace.fr',
      })
    ).toStrictEqual({
      prefix: 'https://',
      separator: '@',
      suffix: 'aptispace.fr',
    });

    expect(editableTextFieldState.resolveValidationConfig({})).toStrictEqual({
      mode: 'text',
      required: false,
      minLength: 0,
      maxLength: 0,
      pattern: undefined,
      validate: undefined,
    });
    expect(
      editableTextFieldState.resolveValidationConfig({
        validationMode: 'email',
        required: true,
        minLength: -2,
        maxLength: 12.9,
      })
    ).toStrictEqual({
      mode: 'email',
      required: true,
      minLength: 0,
      maxLength: 12,
      pattern: undefined,
      validate: undefined,
    });

    expect(editableTextFieldState.resolveFieldIds({})).toStrictEqual({
      rootId: 'editable-text-field',
      labelId: 'editable-text-field-label',
      errorId: 'editable-text-field-error',
      testId: 'editable-text-field',
    });
    expect(
      editableTextFieldState.resolveFieldIds({ id: 'email', dataTestId: 'em' })
    ).toStrictEqual({
      rootId: 'email',
      labelId: 'email-label',
      errorId: 'email-error',
      testId: 'em',
    });

    const affix = { prefix: '', separator: '@', suffix: 'aptispace.fr' };
    expect(
      editableTextFieldState.createInitialState(
        { defaultValue: 'alice@aptispace.fr', defaultEditing: true },
        affix
      )
    ).toStrictEqual({
      editing: true,
      committed: 'alice',
      seedDraft: 'alice',
      liveDraft: 'alice',
      error: null,
      tampered: false,
    });

    expect(editableTextFieldState.canEditField({})).toBe(true);
    expect(editableTextFieldState.canEditField({ disabled: true })).toBe(false);
    expect(editableTextFieldState.canEditField({ readOnly: true })).toBe(false);
  });

  it('applies enterEdit, input, commit, and cancel state transitions', () => {
    const onChange = vi.fn();
    const onEditingChange = vi.fn();
    const onTamperAttempt = vi.fn();
    const props: EditableTextFieldProps = {
      separator: '@',
      suffix: 'aptispace.fr',
      validationMode: 'email',
      required: true,
      onChange,
      onEditingChange,
      onTamperAttempt,
    };
    const init: EditableTextFieldState = {
      editing: false,
      committed: 'alice',
      seedDraft: 'alice',
      liveDraft: 'alice',
      error: null,
      tampered: false,
    };

    expect(
      editableTextFieldState.applyEnterEdit({ disabled: true }, init, 'alice')
    ).toBe(init);
    const entered = editableTextFieldState.applyEnterEdit(props, init, 'alice');
    expect(entered.editing).toBe(true);
    expect(onEditingChange).toHaveBeenCalledWith(true);
    expect(editableTextFieldState.applyEnterEdit(props, entered, 'alice')).toBe(
      entered
    );

    const tampered = editableTextFieldState.applyInput(
      props,
      entered,
      'bob@evil.com'
    );
    expect(tampered.tampered).toBe(true);
    expect(onTamperAttempt).toHaveBeenCalledWith('bob@evil.com');
    expect(tampered.error?.errorKey).toBe('editableFieldErrTamper');

    const cleaned = editableTextFieldState.applyInput(props, tampered, 'bob.s');
    expect(cleaned.error).toBeNull();
    expect(cleaned.tampered).toBe(true);

    const badCommit = editableTextFieldState.applyCommit(
      props,
      entered,
      'bob@evil.com'
    );
    expect(badCommit.editing).toBe(true);
    expect(badCommit.error?.errorKey).toBe('editableFieldErrTamper');

    const okCommit = editableTextFieldState.applyCommit(
      props,
      cleaned,
      'bob.s'
    );
    expect(okCommit.editing).toBe(false);
    expect(okCommit.committed).toBe('bob.s');
    expect(onEditingChange).toHaveBeenLastCalledWith(false);
    expect(onChange).toHaveBeenCalledWith('bob.s@aptispace.fr', {
      editableValue: 'bob.s',
      fullValue: 'bob.s@aptispace.fr',
      tampered: true,
    });

    onEditingChange.mockClear();
    const canceled = editableTextFieldState.applyCancel(props, 'alice');
    expect(canceled.editing).toBe(false);
    expect(canceled.committed).toBe('alice');
    expect(onEditingChange).toHaveBeenCalledWith(false);
  });

  it('handles optional callbacks and preserves clean tampered=false on valid input', () => {
    const init: EditableTextFieldState = {
      editing: false,
      committed: 'alice',
      seedDraft: 'alice',
      liveDraft: 'alice',
      error: null,
      tampered: false,
    };
    const entered = editableTextFieldState.applyEnterEdit({}, init, 'alice');
    expect(entered.editing).toBe(true);

    const cleanInput = editableTextFieldState.applyInput(
      { separator: '@', suffix: 'aptispace.fr' },
      entered,
      'alice.ok'
    );
    expect(cleanInput.tampered).toBe(false);
    expect(cleanInput.error).toBeNull();

    const tamperedNoCb = editableTextFieldState.applyInput(
      { separator: '@', suffix: 'aptispace.fr' },
      entered,
      'bad@evil.com'
    );
    expect(tamperedNoCb.tampered).toBe(true);

    const committedNoCb = editableTextFieldState.applyCommit(
      {},
      entered,
      'bob'
    );
    expect(committedNoCb.editing).toBe(false);
    expect(committedNoCb.committed).toBe('bob');

    const canceledNoCb = editableTextFieldState.applyCancel({}, 'alice');
    expect(canceledNoCb.editing).toBe(false);
    expect(canceledNoCb.committed).toBe('alice');
  });
});
