import { describe, expect, it, vi } from 'vitest';
import { editableTextFieldHandlers } from '../../src/theme/editable-text-field-handlers.ts';
import type {
  EditableTextFieldProps,
  EditableTextFieldState,
} from '../../src/theme/editable-text-field-state.ts';

function makeMockDom(initialText: string) {
  const valueHost = { textContent: initialText, focus: vi.fn() };
  const rootHost = {
    querySelector: (sel: string) => (sel === '.etf_value' ? valueHost : null),
    contains: (other: unknown) => other === 'inside-btn',
  };
  const origin = {
    closest: (sel: string) => (sel === '.etf' ? rootHost : null),
    textContent: initialText,
  };
  return { valueHost, rootHost, origin };
}

describe('editableTextFieldHandlers', () => {
  it('reads/sets host text, locates value host, and detects internal focus', () => {
    const { valueHost, origin } = makeMockDom('initial');
    expect(editableTextFieldHandlers.findValueHost(origin)).toBe(valueHost);
    expect(editableTextFieldHandlers.readHostText(valueHost, 'fb')).toBe(
      'initial'
    );
    expect(editableTextFieldHandlers.readHostText(null, 'fb')).toBe('fb');

    editableTextFieldHandlers.setHostText(null, 'noop');
    editableTextFieldHandlers.setHostText('primitive', 'noop');
    editableTextFieldHandlers.setHostText(valueHost, 'updated');
    expect(valueHost.textContent).toBe('updated');

    expect(
      editableTextFieldHandlers.isInternalFocus(origin, 'inside-btn')
    ).toBe(true);
    expect(editableTextFieldHandlers.isInternalFocus(origin, 'outside')).toBe(
      false
    );
    expect(editableTextFieldHandlers.isInternalFocus(origin, null)).toBe(false);
  });

  it('wires enterEdit, input, confirm, cancel, keyboard, and blur handlers', async () => {
    const onChange = vi.fn();
    const onEditingChange = vi.fn();
    const onTamperAttempt = vi.fn();
    const setState = vi.fn();
    const { valueHost, origin } = makeMockDom('bob.smith');
    const emailProps: EditableTextFieldProps = {
      validationMode: 'email',
      required: true,
      separator: '@',
      suffix: 'aptispace.fr',
      onTamperAttempt,
      onEditingChange,
      onChange,
    };
    const seedState: EditableTextFieldState = {
      committed: 'alice',
      seedDraft: 'alice',
      liveDraft: 'alice',
      editing: false,
      tampered: false,
      error: null,
    };
    const handlers = editableTextFieldHandlers.createFieldHandlers(
      emailProps,
      seedState,
      { committed: 'alice', setState }
    );

    const prevent = vi.fn();
    handlers.onReadKeyDown({ key: 'Tab', preventDefault: prevent });
    expect(prevent).toHaveBeenCalledTimes(0);

    handlers.onReadKeyDown({
      key: 'Enter',
      preventDefault: prevent,
      currentTarget: origin,
    });
    expect(prevent).toHaveBeenCalledTimes(1);
    expect(onEditingChange).toHaveBeenCalledWith(true);
    await Promise.resolve();
    expect(valueHost.focus).toHaveBeenCalledTimes(1);

    handlers.onReadKeyDown({ key: ' ', preventDefault: prevent });
    expect(prevent).toHaveBeenCalledTimes(2);

    handlers.onInput({ currentTarget: { textContent: 'bob@evil.com' } });
    expect(onTamperAttempt).toHaveBeenCalledWith('bob@evil.com');
    const tamperState = setState.mock.calls.at(
      -1
    )?.[0] as EditableTextFieldState;
    expect(tamperState.tampered).toBe(true);

    handlers.onInput({ currentTarget: { textContent: 'bob.smith' } });
    const cleanState = setState.mock.calls.at(
      -1
    )?.[0] as EditableTextFieldState;
    expect(cleanState.error).toBeNull();

    handlers.onEditKeyDown({
      key: 'Enter',
      preventDefault: prevent,
      currentTarget: origin,
    });
    expect(onChange).toHaveBeenCalledWith('bob.smith@aptispace.fr', {
      editableValue: 'bob.smith',
      fullValue: 'bob.smith@aptispace.fr',
      tampered: false,
    });

    handlers.onEditKeyDown({
      key: 'Escape',
      preventDefault: prevent,
      currentTarget: origin,
    });
    expect(valueHost.textContent).toBe('alice');
    expect(onEditingChange).toHaveBeenCalledWith(false);

    const beforeCalls = onChange.mock.calls.length;
    handlers.onBlur({ currentTarget: origin, relatedTarget: 'inside-btn' });
    expect(onChange).toHaveBeenCalledTimes(beforeCalls);

    valueHost.textContent = 'claire.d';
    handlers.onBlur({ currentTarget: origin, relatedTarget: 'outside' });
    expect(onChange).toHaveBeenCalledTimes(beforeCalls + 1);

    const noBlur = editableTextFieldHandlers.createFieldHandlers(
      { ...emailProps, commitOnBlur: false },
      { ...seedState, editing: true },
      { committed: 'alice', setState }
    );
    noBlur.onBlur({ currentTarget: origin, relatedTarget: 'outside' });
    expect(onChange).toHaveBeenCalledTimes(beforeCalls + 1);
  });
});
