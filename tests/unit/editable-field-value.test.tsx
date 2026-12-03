import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { EditableFieldValue } from '../../src/components/atoms/editable-field-value.tsx';

const noop = () => undefined;

describe('EditableFieldValue Atom', () => {
  it('renders prefix, value, separator, suffix across read, static, and edit states', () => {
    const readHtml = renderToStaticMarkup(
      <EditableFieldValue
        affix={{ prefix: 'mailto:', separator: '@', suffix: 'aptispace.fr' }}
        editing={false}
        canEdit
        displayText="alice"
        seedDraft="alice"
        placeholderText="Click to edit"
        ariaName="Email"
        errorId="em-err"
        testId="ev"
        hasError={false}
        onEnterEdit={noop}
        onInput={noop}
        onReadKeyDown={noop}
        onEditKeyDown={noop}
        onBlur={noop}
      />
    );
    expect(readHtml).toContain('m3e-form-field');
    expect(readHtml).toContain('slot="prefix-text"');
    expect(readHtml).toContain('slot="suffix-text"');
    expect(readHtml).toContain('data-testid="ev-prefix"');
    expect(readHtml).toContain('class="etf_separator"');
    expect(readHtml).toContain('data-testid="ev-separator"');
    expect(readHtml).toContain('class="etf_suffix"');
    expect(readHtml).toContain('data-testid="ev-suffix"');
    expect(readHtml).toContain('data-testid="ev-value"');
    expect(readHtml).toContain('aria-label="Email: alice"');
    expect(readHtml.match(/contenteditable="false"/gi)).toHaveLength(2);
    expect(readHtml).toContain('type="text"');
    expect(readHtml).toContain('tabindex="-1"');
    expect(readHtml).toContain('aria-hidden="true"');
    expect(readHtml).toContain('class="etf_validity_proxy"');
    expect(readHtml).toContain('mailto:');
    expect(readHtml).toContain('alice');
    expect(readHtml).toContain('@');
    expect(readHtml).toContain('aptispace.fr');
    expect(readHtml).toContain('role="button"');

    const staticHtml = renderToStaticMarkup(
      <EditableFieldValue
        affix={{ prefix: '', separator: '', suffix: '' }}
        editing={false}
        canEdit={false}
        displayText=""
        seedDraft=""
        placeholderText="Empty"
        ariaName="Title"
        errorId="t-err"
        testId="st"
        hasError={false}
        onEnterEdit={noop}
        onInput={noop}
        onReadKeyDown={noop}
        onEditKeyDown={noop}
        onBlur={noop}
      />
    );
    expect(staticHtml).toContain('Empty');
    expect(staticHtml).toContain('data-empty="true"');
    expect(staticHtml).toContain('data-testid="st-value"');
    expect(staticHtml).not.toContain('role="button"');
    expect(staticHtml).not.toContain('slot="suffix-text"');

    const editHtml = renderToStaticMarkup(
      <EditableFieldValue
        affix={{ prefix: '', separator: '', suffix: '' }}
        editing
        canEdit
        displayText="alice"
        seedDraft="alice"
        placeholderText="Empty"
        ariaName="Title"
        errorId="t-err"
        errorText="Invalid value"
        testId="ed"
        hasError
        onEnterEdit={noop}
        onInput={noop}
        onReadKeyDown={noop}
        onEditKeyDown={noop}
        onBlur={noop}
      />
    );
    expect(editHtml).toContain('role="textbox"');
    expect(editHtml).toContain('data-testid="ed-value"');
    expect(editHtml).toContain('aria-invalid="true"');
    expect(editHtml).toContain('aria-describedby="t-err"');
    expect(editHtml).toContain('slot="error"');
    expect(editHtml).toContain('id="t-err"');
    expect(editHtml).toContain('role="alert"');
    expect(editHtml).toContain('aria-live="polite"');
    expect(editHtml).toContain('data-testid="ed-error"');
    expect(editHtml).toContain('Invalid value');

    const formFieldErr = EditableFieldValue({
      affix: { prefix: '', separator: '', suffix: '' },
      editing: true,
      canEdit: true,
      displayText: 'alice',
      seedDraft: 'alice',
      placeholderText: 'Empty',
      ariaName: 'Title',
      errorId: 't-err',
      errorText: 'Invalid value',
      testId: 'ed',
      hasError: true,
      onEnterEdit: noop,
      onInput: noop,
      onReadKeyDown: noop,
      onEditKeyDown: noop,
    }).props as Record<string, unknown>;
    expect(formFieldErr.variant).toBe('outlined');
    expect(formFieldErr.floatLabel).toBe('always');
    expect(formFieldErr.hideSubscript).toBe('auto');
    expect(formFieldErr.error).toBe(true);
    expect(formFieldErr.className).toBe('etf_row etf_form_field');

    const editOkHtml = renderToStaticMarkup(
      <EditableFieldValue
        affix={{ prefix: '', separator: '', suffix: '' }}
        editing
        canEdit
        displayText="alice"
        seedDraft="alice"
        placeholderText="Empty"
        ariaName="Title"
        errorId="t-err"
        errorText={null}
        testId="ed-ok"
        hasError={false}
        onEnterEdit={noop}
        onInput={noop}
        onReadKeyDown={noop}
        onEditKeyDown={noop}
        onBlur={noop}
      />
    );
    expect(editOkHtml).toContain('role="textbox"');
    expect(editOkHtml).not.toContain('aria-invalid');
    expect(editOkHtml).not.toContain('aria-describedby');
    expect(editOkHtml).not.toContain('slot="error"');
  });

  it('renders suffix group when only separator or only suffix is provided', () => {
    const sepOnlyHtml = renderToStaticMarkup(
      <EditableFieldValue
        affix={{ prefix: '', separator: '/', suffix: '' }}
        editing={false}
        canEdit
        displayText="slug"
        seedDraft="slug"
        placeholderText="Empty"
        ariaName="Slug"
        errorId="s-err"
        testId="sep-only"
        hasError={false}
        onEnterEdit={noop}
        onInput={noop}
        onReadKeyDown={noop}
        onEditKeyDown={noop}
      />
    );
    expect(sepOnlyHtml).toContain('slot="suffix-text"');
    expect(sepOnlyHtml).toContain('data-testid="sep-only-separator"');
    expect(sepOnlyHtml).not.toContain('data-testid="sep-only-suffix"');

    const sufOnlyHtml = renderToStaticMarkup(
      <EditableFieldValue
        affix={{ prefix: '', separator: '', suffix: '.fr' }}
        editing={false}
        canEdit
        displayText="site"
        seedDraft="site"
        placeholderText="Empty"
        ariaName="Domain"
        errorId="d-err"
        testId="suf-only"
        hasError={false}
        onEnterEdit={noop}
        onInput={noop}
        onReadKeyDown={noop}
        onEditKeyDown={noop}
      />
    );
    expect(sufOnlyHtml).toContain('slot="suffix-text"');
    expect(sufOnlyHtml).toContain('data-testid="suf-only-suffix"');
    expect(sufOnlyHtml).not.toContain('data-testid="suf-only-separator"');
  });
});
