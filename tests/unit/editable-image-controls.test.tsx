import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { EditableImageControls } from '../../src/components/atoms/editable-image-controls.tsx';
import { findTreeNode } from './react-tree-helper.ts';

describe('EditableImageControls Atom', () => {
  const noop = () => undefined;

  it('renders universal URL input in animated popover and outlined reset button in corner when editing', () => {
    const html = renderToStaticMarkup(
      <EditableImageControls
        inputId="e1-url"
        errorId="e1-error"
        testId="e1"
        urlValue="https://cdn.test/pic.png"
        canReset
        errorKey={null}
        onUrlInput={noop}
        onPaste={noop}
        onReset={noop}
      />
    );
    expect(html).toContain('data-testid="e1-pencil"');
    expect(html).toContain('etf_actions');
    expect(html).toContain('etf_icon_btn etf_edit_btn eimg_reset_btn');
    expect(html).toContain('data-testid="e1-reset-btn"');
    expect(html).toContain('aria-label="Restore default picture"');
    expect(html).toContain('data-testid="e1-popover"');
    expect(html).toContain('data-open="true"');
    expect(html).toContain('tabindex="0"');
    expect(html).toContain('m3e-form-field');
    expect(html).toContain('class="etf_form_field"');
    expect(html).toContain('data-testid="e1-controls"');
    expect(html).toContain('data-testid="e1-url-input"');
    expect(html).toContain('type="text"');
    expect(html).toContain('inputMode="url"');
    expect(html).toContain('class="eimg_url_input"');
    expect(html).toContain('value="https://cdn.test/pic.png"');
    expect(html).toContain('placeholder="Paste address, drop or pick file"');
    expect(html).toContain('aria-label="Source address or paste graphic"');
    expect(html).not.toContain('type="file"');
    expect(html).not.toContain('role="alert"');
    expect(html).not.toContain('slot="error"');

    const okFormField = findTreeNode(
      EditableImageControls({
        inputId: 'e1-url',
        errorId: 'e1-error',
        testId: 'e1',
        urlValue: 'https://cdn.test/pic.png',
        canReset: true,
        errorKey: null,
        onUrlInput: noop,
        onPaste: noop,
        onReset: noop,
      }),
      (p) => p.className === 'etf_form_field'
    );
    expect(okFormField?.variant).toBe('outlined');
    expect(okFormField?.hideSubscript).toBe('auto');
    expect(okFormField?.error).toBe(false);
  });

  it('supports custom placeholder, French i18n, hidden file input, collapsed mode, disabled reset, and error alert', () => {
    const html = renderToStaticMarkup(
      <EditableImageControls
        inputId="e2-url"
        fileId="e2-file"
        errorId="e2-error"
        testId="e2"
        urlValue="javascript:alert(1)"
        placeholder="Lien personnalisé"
        locale="fr"
        canReset={false}
        errorKey="editableImageErrUnsafeUrl"
        onUrlInput={noop}
        onPaste={noop}
        onReset={noop}
      />
    );
    expect(html).toContain('id="e2-file"');
    expect(html).toContain('type="file"');
    expect(html).toContain('accept="image/*"');
    expect(html).toContain('tabindex="-1" aria-hidden="true"');
    expect(html).toContain('class="eimg_file_input"');
    expect(html).toContain('data-testid="e2-file-input"');
    expect(html).toContain('placeholder="Lien personnalisé"');
    expect(html).toContain('aria-label="Adresse web ou coller un visuel"');
    expect(html).toContain('aria-label="Rétablir le visuel initial"');
    expect(html).toContain('m3e-icon-button');
    expect(html).toContain('aria-invalid="true"');
    expect(html).toContain('aria-describedby="e2-error"');
    expect(html).toContain('slot="error"');
    expect(html).toContain('data-testid="e2-error"');
    expect(html).toContain('role="alert"');
    expect(html).toContain('Protocole de lien non autorisé');

    const errFormField = findTreeNode(
      EditableImageControls({
        inputId: 'e2-url',
        errorId: 'e2-error',
        testId: 'e2',
        urlValue: 'javascript:alert(1)',
        canReset: false,
        errorKey: 'editableImageErrUnsafeUrl',
        onUrlInput: noop,
        onPaste: noop,
        onReset: noop,
      }),
      (p) => p.className === 'etf_form_field'
    );
    expect(errFormField?.error).toBe(true);

    const getResetDisabled = (t: ReturnType<typeof EditableImageControls>) =>
      (
        t.props as {
          readonly children: readonly [
            {
              readonly props: {
                readonly children: {
                  readonly props: { readonly disabled: boolean };
                };
              };
            },
            unknown,
            unknown,
          ];
        }
      ).children[0].props.children.props.disabled;

    expect(
      getResetDisabled(
        EditableImageControls({
          inputId: 'u',
          errorId: 'e',
          testId: 't',
          urlValue: '',
          canReset: false,
          errorKey: null,
          onUrlInput: noop,
          onPaste: noop,
          onReset: noop,
        })
      )
    ).toBe(true);
    expect(
      getResetDisabled(
        EditableImageControls({
          inputId: 'u',
          errorId: 'e',
          testId: 't',
          urlValue: 'https://a.test/x.png',
          canReset: true,
          errorKey: null,
          onUrlInput: noop,
          onPaste: noop,
          onReset: noop,
        })
      )
    ).toBe(false);

    const collapsedHtml = renderToStaticMarkup(
      <EditableImageControls
        inputId="c-url"
        fileId="c-file"
        errorId="c-err"
        testId="c"
        editing={false}
        urlValue=""
        canReset
        errorKey={null}
        onUrlInput={noop}
        onPaste={noop}
        onReset={noop}
      />
    );
    expect(collapsedHtml).toContain('data-testid="c-file-input"');
    expect(collapsedHtml).toContain('<m3e-fab');
    expect(collapsedHtml).toContain('class="eimg_edit_fab"');
    expect(collapsedHtml).toContain('aria-label="Edit field"');
    expect(collapsedHtml).toContain('data-testid="c-edit-btn"');
    expect(collapsedHtml).toContain(
      'data-open="false" aria-hidden="true" data-testid="c-popover"'
    );
    expect(collapsedHtml).toContain(
      'id="c-url" type="text" inputMode="url" tabindex="-1"'
    );
    expect(collapsedHtml).not.toContain('data-testid="c-reset-btn"');

    const collapsedFrHtml = renderToStaticMarkup(
      <EditableImageControls
        inputId="cf-url"
        errorId="cf-err"
        testId="cf"
        locale="fr"
        editing={false}
        urlValue=""
        canReset={false}
        errorKey={null}
        onUrlInput={noop}
        onPaste={noop}
        onReset={noop}
      />
    );
    expect(collapsedFrHtml).toContain('aria-label="Modifier le champ"');
  });
});
