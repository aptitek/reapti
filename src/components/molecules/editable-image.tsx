import React, { type ReactElement } from 'react';
import { Box } from 'styled-system/jsx';
import { DEFAULT_LOCALE } from '../../i18n/locales';
import {
  resolveEditableImageString,
  type EditableImageStringKey,
} from '../../i18n/editable-image-strings';
import { editableImageHandlers } from '../../theme/editable-image-handlers';
import {
  editableImageState,
  type EditableImageProps,
  type EditableImageState,
} from '../../theme/editable-image-state';
import {
  EditableImageControls,
  type EditableImageControlsProps,
} from '../atoms/editable-image-controls';
import {
  EditableImageMedia,
  type EditableImageMediaProps,
} from '../atoms/editable-image-media';

export {
  EditableImageControls,
  EditableImageMedia,
  type EditableImageControlsProps,
  type EditableImageMediaProps,
};

type Handlers = ReturnType<typeof editableImageHandlers.createImageHandlers>;
type Ctx = {
  readonly ids: ReturnType<typeof editableImageState.resolveIds>;
  readonly state: EditableImageState;
  readonly activeSrc: string;
  readonly urlValue: string;
  readonly canEdit: boolean;
  readonly openBrowse: () => void;
  readonly h: Handlers;
};

const lbl = (p: EditableImageProps, k: EditableImageStringKey): string =>
  resolveEditableImageString(p.locale ?? DEFAULT_LOCALE, k);
const rootCls = (c?: string): string => (c ? `eimg ${c}` : 'eimg');
const resolveAlt = (p: EditableImageProps): string =>
  p.alt ?? p.label ?? lbl(p, 'editableImageAlt');
const resolveUrl = (
  p: EditableImageProps,
  st: EditableImageState,
  s: string
) => (p.src === undefined || st.errorKey ? st.urlInput : s);
const canResetImg = (p: EditableImageProps, c: Ctx): boolean =>
  c.activeSrc !== editableImageState.resolveResetTarget(p) ||
  Boolean(c.state.errorKey);

const renderCtrl = (p: EditableImageProps, c: Ctx): ReactElement | null =>
  c.canEdit ? (
    <EditableImageControls
      inputId={c.ids.inputId}
      fileId={c.ids.fileId}
      accept={p.accept}
      errorId={c.ids.errorId}
      testId={c.ids.testId}
      urlValue={c.urlValue}
      placeholder={p.placeholder}
      locale={p.locale}
      canReset={canResetImg(p, c)}
      errorKey={c.state.errorKey}
      onUrlInput={c.h.onUrlInput}
      onFileChange={c.h.onFileChange}
      onPaste={c.h.onPaste}
      onDragOver={c.h.onDragOver}
      onDragLeave={c.h.onDragLeave}
      onDrop={c.h.onDrop}
      onReset={c.h.onReset}
    />
  ) : null;

const renderMedia = (p: EditableImageProps, c: Ctx): ReactElement => (
  <EditableImageMedia
    mode={editableImageState.resolveDisplayMode(
      c.activeSrc,
      Boolean(p.loading),
      c.state.failed
    )}
    src={c.activeSrc}
    alt={resolveAlt(p)}
    shape={editableImageState.resolveShape(p)}
    fallbackIcon={editableImageState.resolveFallbackIcon(p)}
    canEdit={c.canEdit}
    locale={p.locale}
    testId={c.ids.testId}
    onBrowse={c.openBrowse}
    onKeyDown={c.h.onSurfaceKeyDown}
    onDragOver={c.h.onDragOver}
    onDragLeave={c.h.onDragLeave}
    onDrop={c.h.onDrop}
    onPaste={c.h.onPaste}
    onImgLoad={c.h.onImgLoad}
    onImgError={c.h.onImgError}
  />
);

const renderRoot = (p: EditableImageProps, c: Ctx): ReactElement => (
  <Box
    id={c.ids.rootId}
    className={rootCls(p.className)}
    role="group"
    aria-label={p.label ?? lbl(p, 'editableImageLabel')}
    data-variant={editableImageState.resolveVariant(p)}
    data-aspect={editableImageState.resolveAspectRatio(p)}
    data-size={p.size ?? 'md'}
    data-editable={String(c.canEdit)}
    data-dragging={String(c.state.dragging)}
    data-invalid={String(Boolean(c.state.errorKey))}
    data-readonly={String(Boolean(p.readOnly))}
    data-disabled={String(Boolean(p.disabled))}
    data-testid={c.ids.testId}
  >
    {renderMedia(p, c)}
    {renderCtrl(p, c)}
  </Box>
);

export function EditableImage(props: EditableImageProps): ReactElement {
  const [state, setState] = React.useState(() =>
    editableImageState.createInitialState(props)
  );
  const ids = editableImageState.resolveIds(props);
  const openBrowse = () => editableImageHandlers.triggerFileBrowse(ids.fileId);
  const activeSrc = props.src === undefined ? state.src : props.src;
  const h = editableImageHandlers.createImageHandlers(props, {
    setState,
    openBrowse,
  });
  const canEdit = editableImageState.canEditImage(props);
  const urlValue = resolveUrl(props, state, activeSrc);
  return renderRoot(props, {
    ids,
    state,
    activeSrc,
    urlValue,
    canEdit,
    openBrowse,
    h,
  });
}
