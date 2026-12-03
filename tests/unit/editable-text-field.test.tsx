import React, { isValidElement, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { EditableTextField } from '../../src/components/molecules/editable-text-field.tsx';
import type {
  EditableTextFieldProps,
  EditableTextFieldState,
} from '../../src/theme/editable-text-field-state.ts';

type AnyProps = Record<string, unknown>;

function collectProps(node: ReactNode, out: AnyProps[] = []): AnyProps[] {
  if (Array.isArray(node)) {
    node.forEach((child) => collectProps(child, out));
    return out;
  }
  if (!isValidElement<AnyProps>(node)) return out;
  out.push(node.props);
  return collectProps(node.props.children as ReactNode, out);
}

const findNode = (
  node: ReactNode,
  pred: (p: AnyProps) => boolean
): AnyProps | null => collectProps(node).find(pred) ?? null;

function runWithState(
  props: EditableTextFieldProps,
  state: EditableTextFieldState
) {
  const setState = vi.fn();
  const spy = vi
    .spyOn(React, 'useState')
    .mockImplementation(() => [state, setState]);
  try {
    return { tree: EditableTextField(props), setState };
  } finally {
    spy.mockRestore();
  }
}

describe('EditableTextField Molecule', () => {
  it('renders read-only mode with typography variant, affixes, and pencil edit button', () => {
    const html = renderToStaticMarkup(
      <EditableTextField
        id="email"
        label="Academic Email"
        defaultValue="alice@aptispace.fr"
        separator="@"
        suffix="aptispace.fr"
        prefix="mailto:"
        textVariant="headlineMedium"
        className="custom_etf"
      />
    );
    expect(html).toContain('id="email"');
    expect(html).toContain('class="etf custom_etf"');
    expect(html).toContain('data-variant="headlineMedium"');
    expect(html).toContain('data-editing="false"');
    expect(html).toContain('data-invalid="false"');
    expect(html).toContain('data-testid="editable-text-field-frame"');
    expect(html).toContain(
      'data-testid="editable-text-field-label" class="etf_label">Academic Email<'
    );
    expect(html).toContain('mailto:');
    expect(html).toContain('alice');
    expect(html).toContain('@');
    expect(html).toContain('aptispace.fr');
    expect(html).toContain('data-testid="editable-text-field-edit-btn"');
    expect(html).toContain('aria-label="Edit field"');
    expect(html).toContain('role="button"');
  });

  it('renders empty placeholder, French i18n, and disabled/readOnly states without edit button', () => {
    const emptyFr = renderToStaticMarkup(
      <EditableTextField locale="fr" dataTestId="fr-empty" />
    );
    expect(emptyFr).toContain('data-variant="bodyLarge"');
    expect(emptyFr).toContain(
      'data-testid="fr-empty-label" class="etf_label">Champ texte modifiable<'
    );
    expect(emptyFr).toContain(
      'aria-label="Champ texte modifiable: Cliquer pour modifier"'
    );
    expect(emptyFr).toContain('Cliquer pour modifier');
    expect(emptyFr).toContain('aria-label="Modifier le champ"');
    expect(emptyFr).toContain('data-empty="true"');

    const roHtml = renderToStaticMarkup(
      <EditableTextField defaultValue="Locked" readOnly disabled />
    );
    expect(roHtml).toContain('data-disabled="true"');
    expect(roHtml).toContain('data-readonly="true"');
    expect(roHtml).not.toContain('editable-text-field-edit-btn');
    expect(roHtml).not.toContain('role="button"');
  });

  it('renders edit mode with textbox role, confirm/cancel actions, and validation error alert', () => {
    const { tree } = runWithState(
      {
        id: 'course-email',
        label: 'Courriel',
        value: 'alice@aptispace.fr',
        separator: '@',
        suffix: 'aptispace.fr',
        locale: 'fr',
        dataTestId: 'ce',
      },
      {
        editing: true,
        committed: 'alice',
        seedDraft: 'alice',
        liveDraft: 'alice@evil.com',
        error: {
          valid: false,
          errorKey: 'editableFieldErrTamper',
          customError: null,
        },
        tampered: true,
      }
    );

    const root = findNode(tree, (p) => p['data-testid'] === 'ce');
    const valSlot = findNode(
      tree,
      (p) => p.testId === 'ce' && p.editing === true
    );
    const actionsSlot = findNode(
      tree,
      (p) =>
        typeof p.onConfirm === 'function' && typeof p.onCancel === 'function'
    );
    expect(root).not.toBeNull();
    expect(valSlot).not.toBeNull();
    expect(actionsSlot).not.toBeNull();
    if (!root || !valSlot || !actionsSlot) return;

    expect(root['data-editing']).toBe('true');
    expect(root['data-invalid']).toBe('true');
    expect(Array.isArray(root.children)).toBe(false);
    expect(typeof valSlot.onBlur).toBe('function');
    expect(actionsSlot.onBlur).toBe(valSlot.onBlur);
    expect(valSlot.hasError).toBe(true);
    expect(valSlot.errorId).toBe('course-email-error');
    expect(valSlot.errorText).toBe(
      'Le préfixe, séparateur ou suffixe fixe est protégé'
    );
  });

  it('renders custom error text and ignores empty error objects', () => {
    const { tree } = runWithState(
      {
        defaultValue: 'ABC',
        placeholder: 'Type code',
        ariaLabel: 'Custom Aria',
        dataTestId: 'custom',
      },
      {
        editing: false,
        committed: 'ABC',
        seedDraft: 'ABC',
        liveDraft: 'ABC',
        error: { valid: false, errorKey: null, customError: 'Reserved code' },
        tampered: false,
      }
    );
    const valSlot = findNode(tree, (p) => p.ariaName === 'Custom Aria');
    expect(valSlot?.errorText).toBe('Reserved code');
    expect(valSlot?.placeholderText).toBe('Type code');

    const { tree: noErrTree } = runWithState(
      { defaultValue: 'OK', dataTestId: 'ok' },
      {
        editing: false,
        committed: 'OK',
        seedDraft: 'OK',
        liveDraft: 'OK',
        error: { valid: false, errorKey: null, customError: null },
        tampered: false,
      }
    );
    const noErrVal = findNode(noErrTree, (p) => p.testId === 'ok');
    expect(noErrVal?.errorText).toBeNull();
  });

  it('derives controlled displayText from props.value and wires setState/committed to handlers', () => {
    const { tree, setState } = runWithState(
      {
        value: 'bob@aptispace.fr',
        separator: '@',
        suffix: 'aptispace.fr',
        dataTestId: 'ctrl',
      },
      {
        editing: false,
        committed: 'alice',
        seedDraft: 'alice',
        liveDraft: 'alice',
        error: null,
        tampered: false,
      }
    );
    const valSlot = findNode(
      tree,
      (p) => p.testId === 'ctrl' && p.displayText === 'bob'
    );
    expect(valSlot).not.toBeNull();
    expect(valSlot?.displayText).toBe('bob');
    (valSlot?.onEnterEdit as () => void)();
    expect(setState).toHaveBeenCalledWith({
      editing: true,
      committed: 'bob',
      seedDraft: 'bob',
      liveDraft: 'bob',
      error: null,
      tampered: false,
    });
  });
});
