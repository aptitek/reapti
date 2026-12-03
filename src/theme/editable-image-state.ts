import type { ShapeName } from '@m3e/react/shape';

export type EditableImageVariant = 'avatar' | 'illustration';
export type EditableImageAspectRatio =
  '1/1' | '4/3' | '16/9' | '3/2' | '2/3' | '3/4';
export type EditableImageSize = 'sm' | 'md' | 'lg';
export type EditableImageShape = ShapeName;
export type EditableImageSource = 'file' | 'drop' | 'paste' | 'url' | 'reset';
export type EditableImageDisplayMode = 'loading' | 'image' | 'fallback';
export type EditableImageErrorKey =
  | 'editableImageErrUnsafeUrl'
  | 'editableImageErrInvalidFile'
  | 'editableImageErrLoadFailed';

export type EditableImageChangeDetail = {
  readonly url: string;
  readonly source: EditableImageSource;
  readonly file: File | null;
};

export type EditableImageProps = {
  readonly id?: string;
  readonly src?: string;
  readonly defaultSrc?: string;
  readonly resetSrc?: string;
  readonly alt?: string;
  readonly label?: string;
  readonly variant?: EditableImageVariant;
  readonly shape?: EditableImageShape;
  readonly aspectRatio?: EditableImageAspectRatio;
  readonly size?: EditableImageSize;
  readonly fallbackIcon?: string;
  readonly accept?: string;
  readonly loading?: boolean;
  readonly readOnly?: boolean;
  readonly disabled?: boolean;
  readonly placeholder?: string;
  readonly locale?: string;
  readonly className?: string;
  readonly dataTestId?: string;
  readonly createObjectUrl?: (file: File) => string;
  readonly onChange?: (url: string, detail: EditableImageChangeDetail) => void;
  readonly onReset?: () => void;
  readonly onError?: (reason: EditableImageErrorKey) => void;
};

export type EditableImageState = {
  readonly editing: boolean;
  readonly src: string;
  readonly urlInput: string;
  readonly dragging: boolean;
  readonly failed: boolean;
  readonly errorKey: EditableImageErrorKey | null;
};

type EditableImageFileRequest = {
  readonly file: File;
  readonly source: EditableImageSource;
  readonly createUrl: (file: File) => string;
};

const SAFE_URL_RE = /^(?:https?:\/\/|blob:|data:image\/|\/|\.\.?\/)/i;

const resolveVariant = (p: EditableImageProps): EditableImageVariant =>
  p.variant ?? 'illustration';

const resolveAspectRatio = (p: EditableImageProps): EditableImageAspectRatio =>
  p.aspectRatio ?? (resolveVariant(p) === 'avatar' ? '1/1' : '16/9');

const resolveShape = (p: EditableImageProps): EditableImageShape | undefined =>
  p.shape ?? (resolveVariant(p) === 'avatar' ? 'circle' : undefined);

const resolveFallbackIcon = (p: EditableImageProps): string =>
  p.fallbackIcon ?? (resolveVariant(p) === 'avatar' ? 'person' : 'landscape');

const resolveBaseId = (p: EditableImageProps): string =>
  p.id ?? p.dataTestId ?? 'editable-image';

const resolveIds = (p: EditableImageProps) => {
  const base = resolveBaseId(p);
  return {
    rootId: base,
    inputId: `${base}-url`,
    fileId: `${base}-file`,
    errorId: `${base}-error`,
    testId: p.dataTestId ?? 'editable-image',
  };
};

const canEditImage = (p: EditableImageProps): boolean =>
  !p.readOnly && !p.disabled;

const isSafeImageUrl = (raw: string): boolean => {
  const trimmed = raw.trim();
  return trimmed.length === 0 || SAFE_URL_RE.test(trimmed);
};

const makeCleanState = (url: string, editing: boolean): EditableImageState => ({
  editing,
  src: url,
  urlInput: url,
  dragging: false,
  failed: false,
  errorKey: null,
});

const createInitialState = (p: EditableImageProps): EditableImageState =>
  makeCleanState(p.src ?? p.defaultSrc ?? '', false);

const applyEnterEdit = (
  p: EditableImageProps,
  st: EditableImageState,
  activeSrc: string
): EditableImageState =>
  canEditImage(p) ? { ...st, editing: true, urlInput: activeSrc } : st;

const applyCancelEdit = (
  st: EditableImageState,
  activeSrc: string
): EditableImageState => ({
  ...st,
  editing: false,
  urlInput: activeSrc,
  errorKey: null,
});

const applyConfirmEdit = (
  p: EditableImageProps,
  st: EditableImageState
): EditableImageState => {
  const next = applyUrlChange(p, st, st.urlInput);
  return next.errorKey
    ? { ...next, editing: true }
    : { ...next, editing: false };
};

const resolveResetTarget = (p: EditableImageProps): string =>
  p.resetSrc ?? p.defaultSrc ?? '';

const hasLiveImage = (src: string, failed: boolean): boolean =>
  src.length > 0 && !failed;

const resolveDisplayMode = (
  src: string,
  flags: Readonly<{ loading: boolean; failed: boolean }>
): EditableImageDisplayMode => {
  if (flags.loading) return 'loading';
  return hasLiveImage(src, flags.failed) ? 'image' : 'fallback';
};

const emitErr = (p: EditableImageProps, k: EditableImageErrorKey): void => {
  p.onError?.(k);
};

const emitChange = (
  p: EditableImageProps,
  detail: EditableImageChangeDetail
): void => {
  p.onChange?.(detail.url, detail);
};

const applyUrlChange = (
  p: EditableImageProps,
  st: EditableImageState,
  raw: string
): EditableImageState => {
  const trimmed = raw.trim();
  if (!isSafeImageUrl(trimmed)) {
    emitErr(p, 'editableImageErrUnsafeUrl');
    return { ...st, urlInput: raw, errorKey: 'editableImageErrUnsafeUrl' };
  }
  emitChange(p, { url: trimmed, source: 'url', file: null });
  return makeCleanState(trimmed, st.editing);
};

const applyFileSelection = (
  p: EditableImageProps,
  st: EditableImageState,
  req: EditableImageFileRequest
): EditableImageState => {
  if (!req.file.type.startsWith('image/')) {
    emitErr(p, 'editableImageErrInvalidFile');
    return { ...st, dragging: false, errorKey: 'editableImageErrInvalidFile' };
  }
  const url = req.createUrl(req.file);
  emitChange(p, { url, source: req.source, file: req.file });
  return makeCleanState(url, st.editing);
};

const applyReset = (
  p: EditableImageProps,
  editing = false
): EditableImageState => {
  const target = resolveResetTarget(p);
  emitChange(p, { url: target, source: 'reset', file: null });
  p.onReset?.();
  return makeCleanState(target, editing);
};

export const editableImageState = {
  resolveVariant,
  resolveAspectRatio,
  resolveShape,
  resolveFallbackIcon,
  resolveIds,
  canEditImage,
  isSafeImageUrl,
  createInitialState,
  resolveResetTarget,
  resolveDisplayMode,
  applyEnterEdit,
  applyCancelEdit,
  applyConfirmEdit,
  applyUrlChange,
  applyFileSelection,
  applyReset,
};
