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
  it('renders a single masked image in readOnly mode without corner actions or controls', () => {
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
    expect(html).toContain('data-editing="false"');
    expect(html).toContain('data-readonly="true"');
    expect(html).toContain('data-shape="7-sided-cookie"');
    expect(html).toContain('src="https://cdn.test/user.png"');
    expect(html).not.toContain('data-testid="av-ro-pencil"');
    expect(html).not.toContain('data-testid="av-ro-reset-btn"');
    expect(html).not.toContain('data-testid="av-ro-controls"');
    expect(html).not.toContain('data-testid="av-ro-file-input"');
  });

  it('shows only EditableFieldActions pencil at bottom-right when not editing (reset hidden)', () => {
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
    expect(html).toContain('data-editing="false"');
    expect(html).toContain('data-testid="cover-file-input"');
    expect(html).toContain('data-testid="cover-pencil"');
    expect(html).toContain('<m3e-fab');
    expect(html).toContain('data-testid="cover-edit-btn"');
    expect(html).not.toContain('data-testid="cover-reset-btn"');
    expect(html).toContain('data-open="false"');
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
    expect(fbAvatar).not.toContain('data-testid="e-av-pencil"');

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

  it('passes editing, canReset, urlValue, and browse handler cleanly across states', () => {
    const browseSpy = vi.fn();
    type FrameProps = {
      readonly children: readonly [
        {
          readonly props: {
            readonly onBrowse: () => void;
            readonly onImgLoad: () => void;
          };
        },
        {
          readonly props: {
            readonly editing: boolean;
            readonly urlValue: string;
            readonly canReset: boolean;
          };
        },
      ];
    };
    type TreeProps = {
      readonly 'data-editing': string;
      readonly 'data-dragging': string;
      readonly 'data-invalid': string;
      readonly children: { readonly props: FrameProps };
    };

    const { tree, setState } = renderWithState(
      {
        id: 'wire-id',
        src: 'https://cdn.test/ctrl.png',
        defaultSrc: 'https://cdn.test/ctrl.png',
        locale: 'fr',
        dataTestId: 'wire-tid',
      },
      {
        editing: true,
        src: 'https://cdn.test/ctrl.png',
        urlInput: 'javascript:bad',
        dragging: true,
        failed: false,
        errorKey: 'editableImageErrUnsafeUrl',
      }
    );
    const props = tree.props as TreeProps;
    const [media, ctrl] = props.children.props.children;
    expect(props['data-editing']).toBe('true');
    expect(props['data-dragging']).toBe('true');
    expect(props['data-invalid']).toBe('true');
    expect(ctrl.props.editing).toBe(true);
    expect(ctrl.props.urlValue).toBe('javascript:bad');
    expect(ctrl.props.canReset).toBe(true);
    media.props.onImgLoad();
    expect(setState).toHaveBeenCalledTimes(1);

    const cleanControlled = renderWithState(
      {
        src: 'https://cdn.test/ctrl.png',
        defaultSrc: 'https://cdn.test/ctrl.png',
      },
      {
        editing: false,
        src: 'https://cdn.test/old.png',
        urlInput: 'https://cdn.test/old.png',
        dragging: false,
        failed: false,
        errorKey: null,
      }
    );
    const ctrlClean = (cleanControlled.tree.props as TreeProps).children.props
      .children[1].props;
    expect(ctrlClean.urlValue).toBe('https://cdn.test/ctrl.png');
    expect(ctrlClean.canReset).toBe(false);

    const editingControlled = renderWithState(
      {
        src: 'https://cdn.test/ctrl.png',
        defaultSrc: 'https://cdn.test/ctrl.png',
      },
      {
        editing: true,
        src: 'https://cdn.test/ctrl.png',
        urlInput: 'https://cdn.test/editing-draft.png',
        dragging: false,
        failed: false,
        errorKey: null,
      }
    );
    expect(
      (editingControlled.tree.props as TreeProps).children.props.children[1]
        .props.urlValue
    ).toBe('https://cdn.test/editing-draft.png');

    const uncontrolled = renderWithState(
      { defaultSrc: 'https://cdn.test/a.png' },
      {
        editing: false,
        src: 'https://cdn.test/b.png',
        urlInput: 'https://cdn.test/typed-draft.png',
        dragging: false,
        failed: false,
        errorKey: null,
      }
    );
    const [uncMedia, uncCtrl] = (uncontrolled.tree.props as TreeProps).children
      .props.children;
    expect(uncCtrl.props.urlValue).toBe('https://cdn.test/typed-draft.png');
    expect(uncCtrl.props.canReset).toBe(true);

    const prevDoc = globalThis.document;
    Object.defineProperty(globalThis, 'document', {
      configurable: true,
      value: { getElementById: () => ({ click: browseSpy }) },
    });
    try {
      uncMedia.props.onBrowse();
      expect(browseSpy).toHaveBeenCalledTimes(1);
    } finally {
      Object.defineProperty(globalThis, 'document', {
        configurable: true,
        value: prevDoc,
      });
    }
  });

  it('resolves EditableImageMedia display mode from options object for image, failed fallback, and loading', () => {
    type MediaTree = {
      readonly children: {
        readonly props: {
          readonly children: readonly [
            { readonly props: { readonly mode: string } },
            unknown,
          ];
        };
      };
    };
    const getMode = (tree: ReturnType<typeof EditableImage>): string =>
      (tree.props as MediaTree).children.props.children[0].props.mode;

    const loaded = renderWithState(
      { src: 'https://cdn.test/ok.png' },
      {
        editing: false,
        src: 'https://cdn.test/ok.png',
        urlInput: '',
        dragging: false,
        failed: false,
        errorKey: null,
      }
    );
    expect(getMode(loaded.tree)).toBe('image');

    const failed = renderWithState(
      { src: 'https://cdn.test/broken.png' },
      {
        editing: false,
        src: 'https://cdn.test/broken.png',
        urlInput: '',
        dragging: false,
        failed: true,
        errorKey: null,
      }
    );
    expect(getMode(failed.tree)).toBe('fallback');

    const loadingFailed = renderWithState(
      { src: 'https://cdn.test/broken.png', loading: true },
      {
        editing: false,
        src: 'https://cdn.test/broken.png',
        urlInput: '',
        dragging: false,
        failed: true,
        errorKey: null,
      }
    );
    expect(getMode(loadingFailed.tree)).toBe('loading');
  });
});
