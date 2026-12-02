import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { EditableImageControls } from '../../src/components/atoms/editable-image-controls.tsx';

describe('EditableImageControls Atom', () => {
  const noop = () => undefined;

  it('renders universal URL input and outlined reset button reusing editable field action styles', () => {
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
    expect(html).toContain('data-testid="e1-controls"');
    expect(html).toContain('data-testid="e1-url-input"');
    expect(html).toContain('type="text"');
    expect(html).toContain('inputMode="url"');
    expect(html).toContain('class="eimg_url_input"');
    expect(html).toContain('value="https://cdn.test/pic.png"');
    expect(html).toContain('placeholder="Paste address, drop or pick file"');
    expect(html).toContain('aria-label="Source address or paste graphic"');
    expect(html).toContain('etf_actions');
    expect(html).toContain('etf_icon_btn etf_edit_btn eimg_reset_btn');
    expect(html).toContain('data-testid="e1-reset-btn"');
    expect(html).toContain('aria-label="Restore default picture"');
    expect(html).not.toContain('disabled=""');
    expect(html).not.toContain('type="file"');
    expect(html).not.toContain('role="alert"');
  });

  it('supports custom placeholder, French i18n, disabled reset, file input, and error alert', () => {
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

    const treeDisabled = EditableImageControls({
      inputId: 'u',
      errorId: 'e',
      testId: 't',
      urlValue: '',
      canReset: false,
      errorKey: null,
      onUrlInput: noop,
      onPaste: noop,
      onReset: noop,
    });
    const treeEnabled = EditableImageControls({
      inputId: 'u',
      errorId: 'e',
      testId: 't',
      urlValue: 'https://a.test/x.png',
      canReset: true,
      errorKey: null,
      onUrlInput: noop,
      onPaste: noop,
      onReset: noop,
    });
    const getResetDisabled = (t: ReturnType<typeof EditableImageControls>) => {
      const box = (
        t.props as {
          readonly children: readonly [
            unknown,
            {
              readonly props: {
                readonly children: readonly [
                  unknown,
                  {
                    readonly props: {
                      readonly children: {
                        readonly props: { readonly disabled: boolean };
                      };
                    };
                  },
                ];
              };
            },
          ];
        }
      ).children[1];
      return box.props.children[1].props.children.props.disabled;
    };
    expect(getResetDisabled(treeDisabled)).toBe(true);
    expect(getResetDisabled(treeEnabled)).toBe(false);
    expect(html).toContain('aria-label="Adresse web ou coller un visuel"');
    expect(html).toContain('aria-label="Rétablir le visuel initial"');
    expect(html).toContain('aria-invalid="true"');
    expect(html).toContain('aria-describedby="e2-error"');
    expect(html).toContain('data-testid="e2-error"');
    expect(html).toContain('role="alert"');
    expect(html).toContain('Protocole de lien non autorisé');
  });
});
