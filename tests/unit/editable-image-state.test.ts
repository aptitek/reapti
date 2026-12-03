import { describe, expect, it, vi } from 'vitest';
import {
  editableImageState,
  type EditableImageProps,
} from '../../src/theme/editable-image-state';

describe('editableImageState', () => {
  it('resolves variant, aspect ratio, shape, fallback icon, and ids with defaults and overrides', () => {
    expect(editableImageState.resolveVariant({})).toBe('illustration');
    expect(editableImageState.resolveVariant({ variant: 'avatar' })).toBe(
      'avatar'
    );

    expect(editableImageState.resolveAspectRatio({})).toBe('16/9');
    expect(editableImageState.resolveAspectRatio({ variant: 'avatar' })).toBe(
      '1/1'
    );
    expect(
      editableImageState.resolveAspectRatio({
        variant: 'avatar',
        aspectRatio: '4/3',
      })
    ).toBe('4/3');

    expect(editableImageState.resolveShape({})).toBeUndefined();
    expect(editableImageState.resolveShape({ variant: 'avatar' })).toBe(
      'circle'
    );
    expect(
      editableImageState.resolveShape({
        variant: 'illustration',
        shape: '7-sided-cookie',
      })
    ).toBe('7-sided-cookie');

    expect(editableImageState.resolveFallbackIcon({})).toBe('landscape');
    expect(editableImageState.resolveFallbackIcon({ variant: 'avatar' })).toBe(
      'person'
    );
    expect(
      editableImageState.resolveFallbackIcon({ fallbackIcon: 'photo_camera' })
    ).toBe('photo_camera');

    expect(editableImageState.resolveIds({})).toEqual({
      rootId: 'editable-image',
      inputId: 'editable-image-url',
      fileId: 'editable-image-file',
      errorId: 'editable-image-error',
      testId: 'editable-image',
    });
    expect(
      editableImageState.resolveIds({ id: 'avatar-1', dataTestId: 'av-tid' })
    ).toEqual({
      rootId: 'avatar-1',
      inputId: 'avatar-1-url',
      fileId: 'avatar-1-file',
      errorId: 'avatar-1-error',
      testId: 'av-tid',
    });
    expect(editableImageState.resolveIds({ dataTestId: 'only-tid' })).toEqual({
      rootId: 'only-tid',
      inputId: 'only-tid-url',
      fileId: 'only-tid-file',
      errorId: 'only-tid-error',
      testId: 'only-tid',
    });
  });

  it('checks editability and validates safe image URLs', () => {
    expect(editableImageState.canEditImage({})).toBe(true);
    expect(editableImageState.canEditImage({ readOnly: true })).toBe(false);
    expect(editableImageState.canEditImage({ disabled: true })).toBe(false);

    expect(editableImageState.isSafeImageUrl('')).toBe(true);
    expect(editableImageState.isSafeImageUrl('https://cdn.test/a.png')).toBe(
      true
    );
    expect(editableImageState.isSafeImageUrl('http://cdn.test/a.png')).toBe(
      true
    );
    expect(editableImageState.isSafeImageUrl('/assets/photo.webp')).toBe(true);
    expect(editableImageState.isSafeImageUrl('./photo.webp')).toBe(true);
    expect(editableImageState.isSafeImageUrl('../photo.webp')).toBe(true);
    expect(
      editableImageState.isSafeImageUrl('blob:https://app.test/123-456')
    ).toBe(true);
    expect(
      editableImageState.isSafeImageUrl('data:image/png;base64,iVBORw0KGgo=')
    ).toBe(true);
    expect(
      editableImageState.isSafeImageUrl('   https://cdn.test/trimmed.png  ')
    ).toBe(true);

    expect(editableImageState.isSafeImageUrl('javascript:alert(1)')).toBe(
      false
    );
    expect(editableImageState.isSafeImageUrl('JAVASCRIPT:alert(1)')).toBe(
      false
    );
    expect(editableImageState.isSafeImageUrl('vbscript:msgbox(1)')).toBe(false);
    expect(
      editableImageState.isSafeImageUrl(
        'data:text/html,<script>alert(1)</script>'
      )
    ).toBe(false);
    expect(editableImageState.isSafeImageUrl('ftp://host/file.png')).toBe(
      false
    );
  });

  it('creates initial state and resolves display mode (loading, image, fallback)', () => {
    const empty = editableImageState.createInitialState({});
    expect(empty).toEqual({
      editing: false,
      src: '',
      urlInput: '',
      dragging: false,
      failed: false,
      errorKey: null,
    });

    const seeded = editableImageState.createInitialState({
      defaultSrc: 'https://cdn.test/init.png',
    });
    expect(seeded.src).toBe('https://cdn.test/init.png');
    expect(seeded.urlInput).toBe('https://cdn.test/init.png');

    const controlled = editableImageState.createInitialState({
      src: 'https://cdn.test/ctrl.png',
      defaultSrc: 'https://cdn.test/init.png',
    });
    expect(controlled.src).toBe('https://cdn.test/ctrl.png');

    expect(
      editableImageState.resolveDisplayMode('', {
        loading: false,
        failed: false,
      })
    ).toBe('fallback');
    expect(
      editableImageState.resolveDisplayMode('https://cdn.test/a.png', {
        loading: true,
        failed: false,
      })
    ).toBe('loading');
    expect(
      editableImageState.resolveDisplayMode('https://cdn.test/a.png', {
        loading: false,
        failed: true,
      })
    ).toBe('fallback');
    expect(
      editableImageState.resolveDisplayMode('https://cdn.test/a.png', {
        loading: false,
        failed: false,
      })
    ).toBe('image');
  });

  it('applies URL changes, file selections, and reset with callbacks', () => {
    const onChange = vi.fn();
    const onError = vi.fn();
    const onReset = vi.fn();
    const props: EditableImageProps = {
      defaultSrc: 'https://cdn.test/default.png',
      onChange,
      onError,
      onReset,
    };
    const initial = editableImageState.createInitialState(props);

    const unsafe = editableImageState.applyUrlChange(
      props,
      initial,
      'javascript:alert(1)'
    );
    expect(unsafe.src).toBe('https://cdn.test/default.png');
    expect(unsafe.urlInput).toBe('javascript:alert(1)');
    expect(unsafe.errorKey).toBe('editableImageErrUnsafeUrl');
    expect(onError).toHaveBeenCalledWith('editableImageErrUnsafeUrl');
    expect(onChange).not.toHaveBeenCalled();

    const safe = editableImageState.applyUrlChange(
      props,
      unsafe,
      '  https://cdn.test/new.png  '
    );
    expect(safe).toEqual({
      editing: false,
      src: 'https://cdn.test/new.png',
      urlInput: 'https://cdn.test/new.png',
      dragging: false,
      failed: false,
      errorKey: null,
    });
    expect(onChange).toHaveBeenCalledWith('https://cdn.test/new.png', {
      url: 'https://cdn.test/new.png',
      source: 'url',
      file: null,
    });

    const badFile = new File(['txt'], 'note.txt', { type: 'text/plain' });
    const badRes = editableImageState.applyFileSelection(
      props,
      { ...safe, dragging: true },
      {
        file: badFile,
        source: 'file',
        createUrl: () => 'blob:unused',
      }
    );
    expect(badRes.dragging).toBe(false);
    expect(badRes.errorKey).toBe('editableImageErrInvalidFile');
    expect(onError).toHaveBeenCalledWith('editableImageErrInvalidFile');

    // Works cleanly without optional onError/onChange/onReset callbacks
    const silentBad = editableImageState.applyUrlChange({}, initial, 'ftp://x');
    expect(silentBad.errorKey).toBe('editableImageErrUnsafeUrl');
    const silentOk = editableImageState.applyUrlChange({}, initial, '/ok.png');
    expect(silentOk.src).toBe('/ok.png');

    const imgFile = new File(['png'], 'avatar.png', { type: 'image/png' });
    const goodRes = editableImageState.applyFileSelection(props, badRes, {
      file: imgFile,
      source: 'drop',
      createUrl: () => 'blob:https://local/avatar-1',
    });
    expect(goodRes).toEqual({
      editing: false,
      src: 'blob:https://local/avatar-1',
      urlInput: 'blob:https://local/avatar-1',
      dragging: false,
      failed: false,
      errorKey: null,
    });
    expect(onChange).toHaveBeenCalledWith('blob:https://local/avatar-1', {
      url: 'blob:https://local/avatar-1',
      source: 'drop',
      file: imgFile,
    });

    const reset = editableImageState.applyReset(props);
    expect(reset).toEqual({
      editing: false,
      src: 'https://cdn.test/default.png',
      urlInput: 'https://cdn.test/default.png',
      dragging: false,
      failed: false,
      errorKey: null,
    });
    expect(editableImageState.applyReset(props, true).editing).toBe(true);

    // Enter, cancel, and confirm edit transitions
    const entered = editableImageState.applyEnterEdit(
      props,
      initial,
      'https://cdn.test/live.png'
    );
    expect(entered.editing).toBe(true);
    expect(entered.urlInput).toBe('https://cdn.test/live.png');
    expect(
      editableImageState.applyEnterEdit({ readOnly: true }, initial, 'x')
        .editing
    ).toBe(false);

    const cancelled = editableImageState.applyCancelEdit(
      {
        ...entered,
        urlInput: 'javascript:bad',
        errorKey: 'editableImageErrUnsafeUrl',
      },
      'https://cdn.test/live.png'
    );
    expect(cancelled.editing).toBe(false);
    expect(cancelled.urlInput).toBe('https://cdn.test/live.png');
    expect(cancelled.errorKey).toBeNull();

    const badConfirm = editableImageState.applyConfirmEdit(props, {
      ...entered,
      urlInput: 'javascript:bad',
    });
    expect(badConfirm.editing).toBe(true);
    expect(badConfirm.errorKey).toBe('editableImageErrUnsafeUrl');

    const okConfirm = editableImageState.applyConfirmEdit(props, {
      ...entered,
      urlInput: 'https://cdn.test/confirmed.png',
    });
    expect(okConfirm.editing).toBe(false);
    expect(okConfirm.src).toBe('https://cdn.test/confirmed.png');
    expect(onChange).toHaveBeenCalledWith('https://cdn.test/default.png', {
      url: 'https://cdn.test/default.png',
      source: 'reset',
      file: null,
    });
    expect(onReset).toHaveBeenCalledTimes(2);

    expect(
      editableImageState.resolveResetTarget({
        defaultSrc: 'a.png',
        resetSrc: 'b.png',
      })
    ).toBe('b.png');
    expect(editableImageState.resolveResetTarget({})).toBe('');
  });
});
