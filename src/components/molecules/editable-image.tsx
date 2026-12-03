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
import { EditableFieldActions } from '../atoms/editable-field-actions';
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

type Ctx = {
  readonly ids: ReturnType<typeof editableImageState.resolveIds>;
  readonly st: EditableImageState;
  readonly src: string;
  readonly canEdit: boolean;
  readonly openBrowse: () => void;
  readonly h: ReturnType<typeof editableImageHandlers.createImageHandlers>;
};

const lbl = (p: EditableImageProps, k: EditableImageStringKey): string =>
  resolveEditableImageString(p.locale ?? DEFAULT_LOCALE, k);
const rootCls = (c?: string): string => (c ? `eimg ${c}` : 'eimg');
const resolveAlt = (p: EditableImageProps): string =>
  p.alt ?? p.label ?? lbl(p, 'editableImageAlt');
const isDraft = (st: EditableImageState): boolean =>
  st.editing || Boolean(st.errorKey);
const resolveUrl = (
  p: EditableImageProps,
  st: EditableImageState,
  s: string
) => (p.src === undefined || isDraft(st) ? st.urlInput : s);
const canResetImg = (p: EditableImageProps, c: Ctx): boolean =>
  c.src !== editableImageState.resolveResetTarget(p) || Boolean(c.st.errorKey);

const renderActions = (p: EditableImageProps, c: Ctx): ReactElement => (
  <EditableFieldActions
    editing={c.st.editing}
    canEdit={c.canEdit}
    testId={c.ids.testId}
    locale={p.locale}
    onEnterEdit={c.h.onEnterEdit}
    onConfirm={c.h.onConfirmEdit}
    onCancel={c.h.onCancelEdit}
  />
);

const renderCtrl = (p: EditableImageProps, c: Ctx): ReactElement | null =>
  c.canEdit ? (
    <EditableImageControls
      inputId={c.ids.inputId}
      fileId={c.ids.fileId}
      accept={p.accept}
      errorId={c.ids.errorId}
      testId={c.ids.testId}
      editing={c.st.editing}
      urlValue={resolveUrl(p, c.st, c.src)}
      placeholder={p.placeholder}
      locale={p.locale}
      canReset={canResetImg(p, c)}
      errorKey={c.st.errorKey}
      actionsSlot={renderActions(p, c)}
      onUrlInput={c.h.onUrlInput}
      onUrlKeyDown={c.h.onUrlKeyDown}
      onFileChange={c.h.onFileChange}
      onPaste={c.h.onPaste}
      onDragOver={c.h.onDragOver}
      onDragLeave={c.h.onDragLeave}
      onDrop={c.h.onDrop}
      onEnterEdit={c.h.onEnterEdit}
      onReset={c.h.onReset}
    />
  ) : null;

const renderMedia = (p: EditableImageProps, c: Ctx): ReactElement => (
  <EditableImageMedia
    mode={editableImageState.resolveDisplayMode(c.src, {
      loading: Boolean(p.loading),
      failed: c.st.failed,
    })}
    src={c.src}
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
    data-editing={String(c.st.editing)}
    data-dragging={String(c.st.dragging)}
    data-invalid={String(Boolean(c.st.errorKey))}
    data-readonly={String(Boolean(p.readOnly))}
    data-disabled={String(Boolean(p.disabled))}
    data-testid={c.ids.testId}
  >
    <Box className="eimg_frame">
      {renderMedia(p, c)}
      {renderCtrl(p, c)}
    </Box>
  </Box>
);

export function EditableImage(props: EditableImageProps): ReactElement {
  const [st, setState] = React.useState(() =>
    editableImageState.createInitialState(props)
  );
  const ids = editableImageState.resolveIds(props);
  const openBrowse = () => editableImageHandlers.triggerFileBrowse(ids.fileId);
  const src = props.src === undefined ? st.src : props.src;
  const canEdit = editableImageState.canEditImage(props);
  const h = editableImageHandlers.createImageHandlers(props, {
    setState,
    openBrowse,
  });
  return renderRoot(props, { ids, st, src, canEdit, openBrowse, h });
}
