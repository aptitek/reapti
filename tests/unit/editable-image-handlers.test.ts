import { describe, expect, it, vi } from 'vitest';
import { editableImageHandlers } from '../../src/theme/editable-image-handlers';
import {
  editableImageState,
  type EditableImageProps,
  type EditableImageState,
} from '../../src/theme/editable-image-state';

describe('editableImageHandlers', () => {
  it('extracts image files from FileList, DataTransfer, and ClipboardData', () => {
    const img = new File(['x'], 'pic.png', { type: 'image/png' });
    const txt = new File(['t'], 'doc.txt', { type: 'text/plain' });

    expect(editableImageHandlers.pickFirstFile(null)).toBeNull();
    expect(editableImageHandlers.pickFirstFile(undefined)).toBeNull();
    expect(editableImageHandlers.pickFirstFile([undefined])).toBeNull();
    expect(editableImageHandlers.pickFirstFile([txt, img])).toBe(img);
    expect(editableImageHandlers.pickFirstFile([txt])).toBe(txt);
    expect(editableImageHandlers.pickFirstFile([])).toBeNull();

    expect(editableImageHandlers.extractClipboardImage(null)).toBeNull();
    expect(editableImageHandlers.extractClipboardImage({ files: [img] })).toBe(
      img
    );
    expect(
      editableImageHandlers.extractClipboardImage({
        items: [
          undefined,
          { kind: 'file', type: 'text/plain', getAsFile: () => txt },
          { kind: 'string', type: 'image/png', getAsFile: () => img },
          { kind: 'file', type: 'image/webp', getAsFile: () => img },
        ],
      })
    ).toBe(img);
    expect(
      editableImageHandlers.extractClipboardImage({
        items: [
          { kind: 'file', type: 'text/plain', getAsFile: () => txt },
          { kind: 'string', type: 'image/png', getAsFile: () => img },
        ],
      })
    ).toBeNull();

    expect(editableImageHandlers.extractDropUrl(null)).toBe('');
    expect(editableImageHandlers.extractDropUrl({})).toBe('');
    expect(
      editableImageHandlers.extractDropUrl({
        getData: (t) =>
          t === 'text/uri-list' ? '  https://cdn.test/drop.png  ' : '',
      })
    ).toBe('https://cdn.test/drop.png');
    expect(
      editableImageHandlers.extractDropUrl({
        getData: (t) =>
          t === 'text/plain' ? '  https://cdn.test/plain.png  ' : '',
      })
    ).toBe('https://cdn.test/plain.png');
  });

  it('handles URL input, file selection, paste, drag-drop, keyboard browse, reset, and image load/error', () => {
    let state: EditableImageState = editableImageState.createInitialState({
      defaultSrc: 'https://cdn.test/init.png',
    });
    const setState = vi.fn(
      (
        updater:
          | EditableImageState
          | ((prev: EditableImageState) => EditableImageState)
      ) => {
        state = typeof updater === 'function' ? updater(state) : updater;
      }
    );
    const openBrowse = vi.fn();
    const onChange = vi.fn();
    const onError = vi.fn();
    const props: EditableImageProps = {
      defaultSrc: 'https://cdn.test/init.png',
      createObjectUrl: (f) => `blob:local/${f.name}`,
      onChange,
      onError,
    };

    const h = editableImageHandlers.createImageHandlers(props, {
      setState,
      openBrowse,
    });

    // URL typing
    h.onUrlInput({ currentTarget: { value: 'https://cdn.test/typed.png' } });
    expect(state.src).toBe('https://cdn.test/typed.png');

    // Empty / invalid currentTarget & non-string value ignored safely
    h.onUrlInput({ currentTarget: null });
    h.onUrlInput({ currentTarget: 'primitive' });
    h.onUrlInput({ currentTarget: { value: 42 } });
    expect(state.src).toBe('https://cdn.test/typed.png');

    // File input change & non-record / missing / non-File entries ignored safely
    const file = new File(['bin'], 'picked.jpg', { type: 'image/jpeg' });
    h.onFileChange({ currentTarget: { files: [file] } });
    expect(state.src).toBe('blob:local/picked.jpg');
    expect(onChange).toHaveBeenLastCalledWith('blob:local/picked.jpg', {
      url: 'blob:local/picked.jpg',
      source: 'file',
      file,
    });
    h.onFileChange({ currentTarget: null });
    h.onFileChange({ currentTarget: 'primitive' });
    h.onFileChange({ currentTarget: { files: null } });
    h.onFileChange({ currentTarget: { files: 'bad' } });
    h.onFileChange({ currentTarget: { files: {} } });
    h.onFileChange({
      currentTarget: {
        files: {
          length: '1',
          0: new File(['x'], 'fake.png', { type: 'image/png' }),
        },
      },
    });
    h.onFileChange({ currentTarget: { files: ['not-a-file'] } });
    h.onFileChange({ currentTarget: { files: [] } });
    expect(state.src).toBe('blob:local/picked.jpg');

    // Paste image from clipboard (with and without preventDefault)
    const pasted = new File(['bin'], 'clip.png', { type: 'image/png' });
    const preventPaste = vi.fn();
    h.onPaste({
      clipboardData: { files: [pasted] },
      preventDefault: preventPaste,
    });
    expect(preventPaste).toHaveBeenCalledTimes(1);
    expect(state.src).toBe('blob:local/clip.png');
    expect(onChange).toHaveBeenLastCalledWith('blob:local/clip.png', {
      url: 'blob:local/clip.png',
      source: 'paste',
      file: pasted,
    });
    h.onPaste({ clipboardData: { files: [pasted] } });

    // Paste plain text does not preventDefault
    const preventText = vi.fn();
    h.onPaste({ clipboardData: { files: [] }, preventDefault: preventText });
    expect(preventText).not.toHaveBeenCalled();

    // Drag over (including repeated dragOver while already dragging) & drag leave
    const preventDrag = vi.fn();
    h.onDragOver({ preventDefault: preventDrag });
    expect(preventDrag).toHaveBeenCalledTimes(1);
    expect(state.dragging).toBe(true);
    h.onDragOver({ preventDefault: preventDrag });
    expect(state.dragging).toBe(true);
    h.onDragLeave();
    expect(state.dragging).toBe(false);
    h.onDragLeave();
    expect(state.dragging).toBe(false);

    // Drop image file
    const dropped = new File(['bin'], 'drop.webp', { type: 'image/webp' });
    const preventDrop = vi.fn();
    h.onDrop({
      preventDefault: preventDrop,
      dataTransfer: { files: [dropped], getData: () => '' },
    });
    expect(preventDrop).toHaveBeenCalledTimes(1);
    expect(state.src).toBe('blob:local/drop.webp');
    expect(state.dragging).toBe(false);
    expect(onChange).toHaveBeenLastCalledWith('blob:local/drop.webp', {
      url: 'blob:local/drop.webp',
      source: 'drop',
      file: dropped,
    });

    // Drop unsafe URL clears dragging flag while preserving error
    h.onDragOver({});
    expect(state.dragging).toBe(true);
    h.onDrop({
      dataTransfer: {
        files: [],
        getData: (t) => (t === 'text/uri-list' ? 'javascript:bad' : ''),
      },
    });
    expect(state.dragging).toBe(false);
    expect(state.errorKey).toBe('editableImageErrUnsafeUrl');

    // Drop valid URL string
    h.onDragOver({});
    h.onDrop({
      dataTransfer: {
        files: [],
        getData: (t) =>
          t === 'text/uri-list' ? 'https://cdn.test/drag.png' : '',
      },
    });
    expect(state.src).toBe('https://cdn.test/drag.png');
    expect(state.dragging).toBe(false);

    // Drop null dataTransfer clears dragging without changing src
    h.onDragOver({});
    expect(state.dragging).toBe(true);
    h.onDrop({ dataTransfer: null });
    expect(state.dragging).toBe(false);
    expect(state.src).toBe('https://cdn.test/drag.png');

    // Keyboard activation on surface opens file browser
    const preventEnter = vi.fn();
    h.onSurfaceKeyDown({ key: 'Enter', preventDefault: preventEnter });
    expect(preventEnter).toHaveBeenCalledTimes(1);
    expect(openBrowse).toHaveBeenCalledTimes(1);

    const preventSpace = vi.fn();
    h.onSurfaceKeyDown({ key: ' ', preventDefault: preventSpace });
    expect(preventSpace).toHaveBeenCalledTimes(1);
    expect(openBrowse).toHaveBeenCalledTimes(2);

    const preventTab = vi.fn();
    h.onSurfaceKeyDown({ key: 'Tab', preventDefault: preventTab });
    expect(preventTab).not.toHaveBeenCalled();
    expect(openBrowse).toHaveBeenCalledTimes(2);

    // Image load error & recovery
    h.onImgError();
    expect(state.failed).toBe(true);
    expect(state.errorKey).toBe('editableImageErrLoadFailed');
    expect(onError).toHaveBeenCalledWith('editableImageErrLoadFailed');

    h.onImgLoad();
    expect(state.failed).toBe(false);
    expect(state.errorKey).toBeNull();

    // Reset button
    h.onReset();
    expect(state.src).toBe('https://cdn.test/init.png');

    // Pencil edit reveal, keyboard Enter/Escape, confirm & cancel
    h.onEnterEdit();
    expect(state.editing).toBe(true);
    h.onUrlInput({ currentTarget: { value: 'https://cdn.test/enter.png' } });
    const preventEnterKey = vi.fn();
    h.onUrlKeyDown({ key: 'Enter', preventDefault: preventEnterKey });
    expect(preventEnterKey).toHaveBeenCalledTimes(1);
    expect(state.editing).toBe(false);
    expect(state.src).toBe('https://cdn.test/enter.png');

    h.onEnterEdit();
    h.onUrlInput({ currentTarget: { value: 'javascript:bad' } });
    const preventEsc = vi.fn();
    h.onUrlKeyDown({ key: 'Escape', preventDefault: preventEsc });
    expect(preventEsc).toHaveBeenCalledTimes(1);
    expect(state.editing).toBe(false);
    expect(state.errorKey).toBeNull();

    const preventOther = vi.fn();
    h.onUrlKeyDown({ key: 'a', preventDefault: preventOther });
    expect(preventOther).not.toHaveBeenCalled();

    h.onEnterEdit();
    h.onConfirmEdit();
    expect(state.editing).toBe(false);
    h.onEnterEdit();
    h.onCancelEdit();
    expect(state.editing).toBe(false);

    // Controlled src prop overrides internal state on enter/cancel/Escape
    let ctrlSt = editableImageState.createInitialState({
      src: 'https://cdn.test/controlled.png',
    });
    const ctrlH = editableImageHandlers.createImageHandlers(
      { src: 'https://cdn.test/controlled.png' },
      {
        setState: (u) => {
          ctrlSt = typeof u === 'function' ? u(ctrlSt) : u;
        },
        openBrowse: vi.fn(),
      }
    );
    ctrlSt = { ...ctrlSt, src: 'https://cdn.test/stale.png', urlInput: '' };
    ctrlH.onEnterEdit();
    expect(ctrlSt.urlInput).toBe('https://cdn.test/controlled.png');
    ctrlSt = { ...ctrlSt, urlInput: 'https://cdn.test/temp.png' };
    ctrlH.onUrlKeyDown({ key: 'Escape', preventDefault: vi.fn() });
    expect(ctrlSt.urlInput).toBe('https://cdn.test/controlled.png');
    ctrlH.onEnterEdit();
    ctrlSt = { ...ctrlSt, urlInput: 'https://cdn.test/temp2.png' };
    ctrlH.onCancelEdit();
    expect(ctrlSt.urlInput).toBe('https://cdn.test/controlled.png');
  });

  it('ignores interactive events when readOnly or disabled', () => {
    const setState = vi.fn();
    const openBrowse = vi.fn();
    const h = editableImageHandlers.createImageHandlers(
      { readOnly: true },
      { setState, openBrowse }
    );
    h.onDragOver({ preventDefault: vi.fn() });
    h.onDrop({ preventDefault: vi.fn(), dataTransfer: null });
    h.onPaste({ preventDefault: vi.fn(), clipboardData: null });
    h.onSurfaceKeyDown({ key: 'Enter', preventDefault: vi.fn() });
    h.onReset();
    expect(setState).not.toHaveBeenCalled();
    expect(openBrowse).not.toHaveBeenCalled();

    const disabledHandlers = editableImageHandlers.createImageHandlers(
      { disabled: true },
      { setState, openBrowse }
    );
    disabledHandlers.onUrlInput({
      currentTarget: { value: 'https://cdn.test/blocked.png' },
    });
    disabledHandlers.onFileChange({
      currentTarget: {
        files: [new File(['x'], 'blocked.png', { type: 'image/png' })],
      },
    });
    disabledHandlers.onUrlKeyDown({ key: 'Enter', preventDefault: vi.fn() });
    disabledHandlers.onReset();
    expect(setState).not.toHaveBeenCalled();
    expect(openBrowse).not.toHaveBeenCalled();
  });

  it('falls back to global URL.createObjectURL when custom factory is omitted and triggers file browse safely', () => {
    const fn = editableImageHandlers.resolveObjectUrlFactory({});
    expect(typeof fn).toBe('function');
    const url = fn(new File(['img'], 'a.png', { type: 'image/png' }));
    expect(url.startsWith('blob:')).toBe(true);
    globalThis.URL.revokeObjectURL(url);

    const click = vi.fn();
    editableImageHandlers.triggerFileBrowse('f1', {
      getElementById: (id) => (id === 'f1' ? { click } : null),
    });
    expect(click).toHaveBeenCalledTimes(1);
    editableImageHandlers.triggerFileBrowse('missing', {
      getElementById: () => null,
    });
    editableImageHandlers.triggerFileBrowse('no-click', {
      getElementById: () => ({}),
    });
    editableImageHandlers.triggerFileBrowse('non-existent-file-id');

    const silentSet = vi.fn();
    const silentH = editableImageHandlers.createImageHandlers(
      {},
      { setState: silentSet, openBrowse: vi.fn() }
    );
    silentH.onImgError();
    expect(silentSet).toHaveBeenCalledTimes(1);
  });
});
