import { createElement, type ReactElement } from 'react';
import { M3eIcon } from '@m3e/react/icon';
import { M3eLoadingIndicator } from '@m3e/react/loading-indicator';
import { M3eShape } from '@m3e/react/shape';
import { Box } from 'styled-system/jsx';
import { DEFAULT_LOCALE } from '../../i18n/locales';
import {
  resolveEditableImageString,
  type EditableImageStringKey,
} from '../../i18n/editable-image-strings';
import type {
  EditableImageEvent,
  EditableImageKeyEvent,
} from '../../theme/editable-image-handlers';
import type {
  EditableImageDisplayMode,
  EditableImageShape,
} from '../../theme/editable-image-state';

export type EditableImageMediaProps = {
  readonly mode: EditableImageDisplayMode;
  readonly src: string;
  readonly alt: string;
  readonly shape?: EditableImageShape;
  readonly fallbackIcon: string;
  readonly canEdit: boolean;
  readonly locale?: string;
  readonly testId: string;
  readonly onBrowse: () => void;
  readonly onKeyDown: (e: EditableImageKeyEvent) => void;
  readonly onDragOver?: (e: EditableImageEvent) => void;
  readonly onDragLeave?: () => void;
  readonly onDrop?: (e: EditableImageEvent) => void;
  readonly onPaste?: (e: EditableImageEvent) => void;
  readonly onImgLoad: () => void;
  readonly onImgError: () => void;
};

const lbl = (locale: string | undefined, k: EditableImageStringKey): string =>
  resolveEditableImageString(locale ?? DEFAULT_LOCALE, k);

const renderSkeleton = (p: EditableImageMediaProps): ReactElement => (
  <Box
    className="eimg_skeleton m3e_skel_bone"
    role="status"
    aria-label={lbl(p.locale, 'editableImageLoading')}
    data-testid={`${p.testId}-skeleton`}
  >
    <M3eLoadingIndicator
      variant="contained"
      className="m3e_skel_indicator eimg_indicator"
      aria-hidden="true"
    />
  </Box>
);

const renderFallback = (p: EditableImageMediaProps): ReactElement => (
  <Box
    className="eimg_fallback"
    aria-hidden="true"
    data-testid={`${p.testId}-fallback`}
  >
    <M3eIcon
      name={p.fallbackIcon}
      className="eimg_fallback_icon"
      aria-hidden="true"
    />
  </Box>
);

const renderImg = (p: EditableImageMediaProps): ReactElement =>
  createElement('img', {
    className: 'eimg_img',
    src: p.src,
    alt: p.alt,
    draggable: false,
    'data-testid': `${p.testId}-img`,
    onLoad: p.onImgLoad,
    onError: p.onImgError,
  });

const renderInner = (p: EditableImageMediaProps): ReactElement => {
  if (p.mode === 'loading') return renderSkeleton(p);
  if (p.mode === 'image') return renderImg(p);
  return renderFallback(p);
};

const wrapShape = (
  p: EditableImageMediaProps,
  content: ReactElement
): ReactElement =>
  p.shape ? (
    <M3eShape
      name={p.shape}
      className="eimg_shape"
      data-shape={p.shape}
      data-testid={`${p.testId}-shape`}
    >
      {content}
    </M3eShape>
  ) : (
    <Box className="eimg_surface" data-testid={`${p.testId}-surface`}>
      {content}
    </Box>
  );

const renderBadge = (p: EditableImageMediaProps): ReactElement => (
  <Box
    className="eimg_badge etf_edit_btn"
    aria-hidden="true"
    data-testid={`${p.testId}-badge`}
  >
    <M3eIcon name="photo_camera" aria-hidden="true" />
  </Box>
);

const renderEditStage = (
  props: EditableImageMediaProps,
  media: ReactElement
): ReactElement => (
  <Box
    className="eimg_stage"
    role="button"
    tabIndex={0}
    aria-label={lbl(props.locale, 'editableImageBrowse')}
    data-testid={`${props.testId}-stage`}
    onClick={props.onBrowse}
    onKeyDown={props.onKeyDown}
    onDragOver={props.onDragOver}
    onDragLeave={props.onDragLeave}
    onDrop={props.onDrop}
    onPaste={props.onPaste}
  >
    {media}
    {renderBadge(props)}
  </Box>
);

export function EditableImageMedia(
  props: EditableImageMediaProps
): ReactElement {
  const media = wrapShape(props, renderInner(props));
  if (!props.canEdit) {
    return (
      <Box className="eimg_stage" data-testid={`${props.testId}-stage`}>
        {media}
      </Box>
    );
  }
  return renderEditStage(props, media);
}
