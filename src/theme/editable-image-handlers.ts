import {
  editableImageState,
  type EditableImageProps,
  type EditableImageSource,
  type EditableImageState,
} from './editable-image-state';

type FileListLike = {
  readonly length: number;
  readonly [index: number]: File | undefined;
};

type ClipboardItemLike = {
  readonly kind: string;
  readonly type: string;
  readonly getAsFile: () => File | null;
};

type ClipboardLike = {
  readonly files?: FileListLike | null;
  readonly items?: {
    readonly length: number;
    readonly [index: number]: ClipboardItemLike | undefined;
  } | null;
};

type DataTransferLike = {
  readonly files?: FileListLike | null;
  readonly getData?: (format: string) => string;
};

export type EditableImageEvent = {
  readonly currentTarget?: unknown;
  readonly preventDefault?: () => void;
  readonly clipboardData?: ClipboardLike | null;
  readonly dataTransfer?: DataTransferLike | null;
};

export type EditableImageKeyEvent = {
  readonly key: string;
  readonly preventDefault: () => void;
};

type Runtime = {
  readonly setState: (
    updater:
      EditableImageState | ((prev: EditableImageState) => EditableImageState)
  ) => void;
  readonly openBrowse: () => void;
};

type Ctx = {
  readonly p: EditableImageProps;
  readonly rt: Runtime;
  readonly editable: boolean;
};

const isImgFile = (f?: File): boolean => Boolean(f?.type.startsWith('image/'));
const prevent = (e: EditableImageEvent): void => e.preventDefault?.();

const pickFromList = (files: FileListLike): File | null => {
  const arr = Array.from({ length: files.length }, (_, i) => files[i]);
  return arr.find(isImgFile) ?? arr[0] ?? null;
};

const pickFirstFile = (files?: FileListLike | null): File | null =>
  files ? pickFromList(files) : null;

const isImgItem = (it?: ClipboardItemLike): boolean =>
  Boolean(it && it.kind === 'file' && it.type.startsWith('image/'));

const findClipboardItemFile = (items?: ClipboardLike['items']): File | null => {
  if (!items) return null;
  const arr = Array.from({ length: items.length }, (_, i) => items[i]);
  const match = arr.find(isImgItem);
  return match ? match.getAsFile() : null;
};

const extractClipboardImage = (data?: ClipboardLike | null): File | null =>
  data
    ? (pickFirstFile(data.files) ?? findClipboardItemFile(data.items))
    : null;

const readData = (d: DataTransferLike, fmt: string): string =>
  d.getData ? d.getData(fmt).trim() : '';

const extractDropUrl = (data?: DataTransferLike | null): string =>
  data ? readData(data, 'text/uri-list') || readData(data, 'text/plain') : '';

const resolveObjectUrlFactory = (
  p: EditableImageProps
): ((file: File) => string) =>
  p.createObjectUrl ?? ((file: File) => globalThis.URL.createObjectURL(file));

const commitFile = (ctx: Ctx, file: File, source: EditableImageSource) =>
  ctx.rt.setState((prev) =>
    editableImageState.applyFileSelection(ctx.p, prev, {
      file,
      source,
      createUrl: resolveObjectUrlFactory(ctx.p),
    })
  );

const applyDroppedUrl = (ctx: Ctx, url: string) =>
  ctx.rt.setState((prev) =>
    url
      ? editableImageState.applyUrlChange(
          ctx.p,
          { ...prev, dragging: false },
          url
        )
      : { ...prev, dragging: false }
  );

const handleDrop = (ctx: Ctx, e: EditableImageEvent) => {
  prevent(e);
  const file = pickFirstFile(e.dataTransfer?.files);
  if (file) return commitFile(ctx, file, 'drop');
  applyDroppedUrl(ctx, extractDropUrl(e.dataTransfer));
};

const handlePaste = (ctx: Ctx, e: EditableImageEvent) => {
  const file = extractClipboardImage(e.clipboardData);
  if (!file) return;
  prevent(e);
  commitFile(ctx, file, 'paste');
};

const readTargetValue = (target: unknown): string | null => {
  const val: unknown = Reflect.get(Object(target), 'value');
  return typeof val === 'string' ? val : null;
};

const toFileArray = (v: unknown): readonly File[] => {
  const rawLen: unknown = Reflect.get(Object(v), 'length');
  const len = typeof rawLen === 'number' ? rawLen : 0;
  return Array.from({ length: len }, (_, i) =>
    Reflect.get(Object(v), i)
  ).filter((item) => item instanceof File);
};

const readTargetFiles = (target: unknown): FileListLike =>
  toFileArray(Reflect.get(Object(target), 'files'));

const handleUrlInput = (ctx: Ctx, e: EditableImageEvent) => {
  const val = readTargetValue(e.currentTarget);
  if (val !== null) {
    ctx.rt.setState((prev) =>
      editableImageState.applyUrlChange(ctx.p, prev, val)
    );
  }
};

const handleFileChange = (ctx: Ctx, e: EditableImageEvent) => {
  const file = pickFirstFile(readTargetFiles(e.currentTarget));
  if (file) commitFile(ctx, file, 'file');
};

const handleDragOver = (ctx: Ctx, e: EditableImageEvent) => {
  prevent(e);
  ctx.rt.setState((prev) =>
    prev.dragging ? prev : { ...prev, dragging: true }
  );
};

const handleDragLeave = (rt: Runtime) =>
  rt.setState((prev) => (prev.dragging ? { ...prev, dragging: false } : prev));

const handleSurfaceKeyDown = (ctx: Ctx, e: EditableImageKeyEvent) => {
  if (e.key !== 'Enter' && e.key !== ' ') return;
  e.preventDefault();
  ctx.rt.openBrowse();
};

const handleImgLoad = (rt: Runtime) =>
  rt.setState((prev) => ({ ...prev, failed: false, errorKey: null }));

const handleImgError = (p: EditableImageProps, rt: Runtime) => {
  p.onError?.('editableImageErrLoadFailed');
  rt.setState((prev) => ({
    ...prev,
    failed: true,
    errorKey: 'editableImageErrLoadFailed',
  }));
};

const whenEditable =
  <E>(ctx: Ctx, fn: (c: Ctx, ev: E) => void) =>
  (ev: E) => {
    if (ctx.editable) fn(ctx, ev);
  };

const handleUrlKeyDown = (ctx: Ctx, e: EditableImageKeyEvent) => {
  if (e.key === 'Enter') {
    e.preventDefault();
    ctx.rt.setState((prev) => editableImageState.applyConfirmEdit(ctx.p, prev));
    return;
  }
  if (e.key === 'Escape') {
    e.preventDefault();
    ctx.rt.setState((prev) =>
      editableImageState.applyCancelEdit(prev, ctx.p.src ?? prev.src)
    );
  }
};

const handleEnter = (p: EditableImageProps, rt: Runtime) =>
  rt.setState((prev) =>
    editableImageState.applyEnterEdit(p, prev, p.src ?? prev.src)
  );

const handleConfirm = (p: EditableImageProps, rt: Runtime) =>
  rt.setState((prev) => editableImageState.applyConfirmEdit(p, prev));

const handleCancel = (p: EditableImageProps, rt: Runtime) =>
  rt.setState((prev) =>
    editableImageState.applyCancelEdit(prev, p.src ?? prev.src)
  );

const handleReset = (ctx: Ctx) =>
  ctx.rt.setState((prev) => editableImageState.applyReset(ctx.p, prev.editing));

const createImageHandlers = (p: EditableImageProps, rt: Runtime) => {
  const ctx: Ctx = { p, rt, editable: editableImageState.canEditImage(p) };
  return {
    onEnterEdit: () => handleEnter(p, rt),
    onConfirmEdit: () => handleConfirm(p, rt),
    onCancelEdit: () => handleCancel(p, rt),
    onUrlInput: whenEditable(ctx, handleUrlInput),
    onUrlKeyDown: whenEditable(ctx, handleUrlKeyDown),
    onFileChange: whenEditable(ctx, handleFileChange),
    onPaste: whenEditable(ctx, handlePaste),
    onDragOver: whenEditable(ctx, handleDragOver),
    onDragLeave: () => handleDragLeave(rt),
    onDrop: whenEditable(ctx, handleDrop),
    onReset: () => (ctx.editable ? handleReset(ctx) : undefined),
    onSurfaceKeyDown: whenEditable(ctx, handleSurfaceKeyDown),
    onImgLoad: () => handleImgLoad(rt),
    onImgError: () => handleImgError(p, rt),
  };
};

type ClickableEl = { readonly click?: () => void };
type ClickableDoc = {
  readonly getElementById: (id: string) => ClickableEl | null;
};

const clickEl = (el?: ClickableEl | null): void => {
  el?.click?.();
};

const triggerFileBrowse = (
  fileId: string,
  doc: ClickableDoc | undefined = globalThis.document
): void => clickEl(doc?.getElementById(fileId));

export const editableImageHandlers = {
  pickFirstFile,
  extractClipboardImage,
  extractDropUrl,
  resolveObjectUrlFactory,
  triggerFileBrowse,
  createImageHandlers,
};
