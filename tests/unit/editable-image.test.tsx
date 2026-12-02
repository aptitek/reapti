import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { EditableImage } from '../../src/components/molecules/editable-image.tsx';
import type {
  EditableImageProps,
  EditableImageState,
} from '../../src/theme/editable-image-state.ts';

function renderWithState(props: EditableImageProps, state: EditableImageState) {
  const setState = vi.fn();
  const spy = vi
    .spyOn(React, 'useState')
    .mockImplementation(() => [state, setState]);
  try {
    return { tree: EditableImage(props), setState };
  } finally {
    spy.mockRestore();
  }
}

describe('EditableImage Molecule', () => {
  it('renders a single masked image in readOnly mode without input or reset controls', () => {
    const html = renderToStaticMarkup(
      <EditableImage
        id="avatar-ro"
        variant="avatar"
        shape="7-sided-cookie"
        defaultSrc="https://cdn.test/user.png"
        alt="Alice portrait"
        readOnly
        dataTestId="av-ro"
      />
    );
    expect(html).toContain('id="avatar-ro"');
    expect(html).toContain('class="eimg"');
    expect(html).toContain('data-testid="av-ro"');
    expect(html).toContain('data-variant="avatar"');
    expect(html).toContain('data-aspect="1/1"');
    expect(html).toContain('data-size="md"');
    expect(html).toContain('data-editable="false"');
    expect(html).toContain('data-readonly="true"');
    expect(html).toContain('data-shape="7-sided-cookie"');
    expect(html).toContain('src="https://cdn.test/user.png"');
    expect(html).not.toContain('data-testid="av-ro-controls"');
    expect(html).not.toContain('data-testid="av-ro-file-input"');
  });

  it('renders editable illustration with universal URL field, file browser input, and outlined reset button', () => {
    const html = renderToStaticMarkup(
      <EditableImage
        variant="illustration"
        aspectRatio="4/3"
        size="lg"
        src="https://cdn.test/banner.png"
        label="Course cover"
        className="custom-eimg"
        dataTestId="cover"
      />
    );
    expect(html).toContain('class="eimg custom-eimg"');
    expect(html).toContain('aria-label="Course cover"');
    expect(html).toContain('alt="Course cover"');
    expect(html).toContain('data-variant="illustration"');
    expect(html).toContain('data-aspect="4/3"');
    expect(html).toContain('data-size="lg"');
    expect(html).toContain('data-editable="true"');
    expect(html).toContain('data-testid="cover-file-input"');
    expect(html).toContain('accept="image/*"');
    expect(html).toContain('data-testid="cover-controls"');
    expect(html).toContain('data-testid="cover-url-input"');
    expect(html).toContain('value="https://cdn.test/banner.png"');
    expect(html).toContain('data-testid="cover-reset-btn"');
  });

  it('renders loading skeleton, avatar fallback, illustration fallback, and disabled state', () => {
    const skelHtml = renderToStaticMarkup(
      <EditableImage loading variant="avatar" dataTestId="e-skel" />
    );
    expect(skelHtml).toContain('data-testid="e-skel-skeleton"');
    expect(skelHtml).toContain('data-shape="circle"');

    const fbAvatar = renderToStaticMarkup(
      <EditableImage variant="avatar" disabled dataTestId="e-av" />
    );
    expect(fbAvatar).toContain('data-testid="e-av-fallback"');
    expect(fbAvatar).toContain('data-disabled="true"');
    expect(fbAvatar).not.toContain('data-testid="e-av-controls"');

    const fbIllu = renderToStaticMarkup(
      <EditableImage
        defaultSrc="https://cdn.test/fallback-alt.png"
        locale="fr"
        accept="image/png"
        dataTestId="e-fr"
      />
    );
    expect(fbIllu).toContain('aria-label="Image modifiable"');
    expect(fbIllu).toContain('alt="Aperçu visuel"');
    expect(fbIllu).toContain('accept="image/png"');
  });

  it('wires browse handler, controlled/uncontrolled urlValue, and reset state cleanly', () => {
    const browseSpy = vi.fn();
    const { tree, setState } = renderWithState(
      {
        id: 'wire-id',
        src: 'https://cdn.test/ctrl.png',
        defaultSrc: 'https://cdn.test/ctrl.png',
        dataTestId: 'wire-tid',
      },
      {
        src: 'https://cdn.test/ctrl.png',
        urlInput: 'javascript:bad',
        dragging: true,
        failed: false,
        errorKey: 'editableImageErrUnsafeUrl',
      }
    );
    const props = tree.props as {
      readonly 'data-dragging': string;
      readonly 'data-invalid': string;
      readonly children: readonly [
        {
          readonly props: {
            readonly onBrowse: () => void;
            readonly onImgLoad: () => void;
          };
        },
        {
          readonly props: {
            readonly urlValue: string;
            readonly canReset: boolean;
          };
        },
      ];
    };
    expect(props['data-dragging']).toBe('true');
    expect(props['data-invalid']).toBe('true');
    expect(props.children[1].props.urlValue).toBe('javascript:bad');
    expect(props.children[1].props.canReset).toBe(true);
    props.children[0].props.onImgLoad();
    expect(setState).toHaveBeenCalledTimes(1);

    const cleanControlled = renderWithState(
      {
        src: 'https://cdn.test/ctrl.png',
        defaultSrc: 'https://cdn.test/ctrl.png',
      },
      {
        src: 'https://cdn.test/old.png',
        urlInput: 'https://cdn.test/old.png',
        dragging: false,
        failed: false,
        errorKey: null,
      }
    );
    const ctrlChild = (
      cleanControlled.tree.props as {
        readonly children: readonly [
          unknown,
          {
            readonly props: {
              readonly urlValue: string;
              readonly canReset: boolean;
            };
          },
        ];
      }
    ).children[1].props;
    expect(ctrlChild.urlValue).toBe('https://cdn.test/ctrl.png');
    expect(ctrlChild.canReset).toBe(false);

    const uncontrolled = renderWithState(
      { defaultSrc: 'https://cdn.test/a.png' },
      {
        src: 'https://cdn.test/b.png',
        urlInput: 'https://cdn.test/typed-draft.png',
        dragging: false,
        failed: false,
        errorKey: null,
      }
    );
    const uncChild = (
      uncontrolled.tree.props as {
        readonly children: readonly [
          { readonly props: { readonly onBrowse: () => void } },
          {
            readonly props: {
              readonly urlValue: string;
              readonly canReset: boolean;
            };
          },
        ];
      }
    ).children;
    expect(uncChild[1].props.urlValue).toBe('https://cdn.test/typed-draft.png');
    expect(uncChild[1].props.canReset).toBe(true);
    const prevDoc = globalThis.document;
    Object.defineProperty(globalThis, 'document', {
      configurable: true,
      value: { getElementById: () => ({ click: browseSpy }) },
    });
    try {
      uncChild[0].props.onBrowse();
      expect(browseSpy).toHaveBeenCalledTimes(1);
    } finally {
      Object.defineProperty(globalThis, 'document', {
        configurable: true,
        value: prevDoc,
      });
    }
  });
});
