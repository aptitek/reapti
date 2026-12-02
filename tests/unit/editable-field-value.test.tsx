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
    expect(staticHtml).not.toContain('role="button"');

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
    expect(editHtml).toContain('aria-invalid="true"');
    expect(editHtml).toContain('aria-describedby="t-err"');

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
  });
});
