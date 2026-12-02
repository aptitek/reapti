import { createElement, type ReactElement } from 'react';
import { M3eButton } from '@m3e/react/button';
import { M3eIcon } from '@m3e/react/icon';
import { Box } from 'styled-system/jsx';
import { DEFAULT_LOCALE } from '../../i18n/locales';
import {
  resolveEditableImageString,
  type EditableImageStringKey,
} from '../../i18n/editable-image-strings';
import type { EditableImageEvent } from '../../theme/editable-image-handlers';
import type { EditableImageErrorKey } from '../../theme/editable-image-state';

export type EditableImageControlsProps = {
  readonly inputId: string;
  readonly fileId?: string;
  readonly accept?: string;
  readonly errorId: string;
  readonly testId: string;
  readonly urlValue: string;
  readonly placeholder?: string;
  readonly locale?: string;
  readonly canReset: boolean;
  readonly errorKey: EditableImageErrorKey | null;
  readonly onUrlInput: (e: EditableImageEvent) => void;
  readonly onFileChange?: (e: EditableImageEvent) => void;
  readonly onPaste: (e: EditableImageEvent) => void;
  readonly onDragOver?: (e: EditableImageEvent) => void;
  readonly onDragLeave?: () => void;
  readonly onDrop?: (e: EditableImageEvent) => void;
  readonly onReset: () => void;
};

const lbl = (locale: string | undefined, k: EditableImageStringKey): string =>
  resolveEditableImageString(locale ?? DEFAULT_LOCALE, k);

const renderError = (p: EditableImageControlsProps): ReactElement | null =>
  p.errorKey ? (
    <Box
      id={p.errorId}
      className="etf_error"
      role="alert"
      aria-live="polite"
      data-testid={`${p.testId}-error`}
    >
      <M3eIcon name="error" aria-hidden="true" />
      {lbl(p.locale, p.errorKey)}
    </Box>
  ) : null;

const renderResetBtn = (p: EditableImageControlsProps): ReactElement => (
  <Box className="etf_actions">
    <M3eButton
      variant="outlined"
      className="etf_icon_btn etf_edit_btn eimg_reset_btn"
      disabled={!p.canReset}
      aria-label={lbl(p.locale, 'editableImageReset')}
      data-testid={`${p.testId}-reset-btn`}
      onClick={p.onReset}
    >
      <M3eIcon name="restart_alt" aria-hidden="true" />
    </M3eButton>
  </Box>
);

const resolvePh = (p: EditableImageControlsProps): string =>
  p.placeholder ?? lbl(p.locale, 'editableImageUrlPlaceholder');

const renderUrlInput = (p: EditableImageControlsProps): ReactElement => {
  const hasErr = Boolean(p.errorKey);
  return createElement('input', {
    id: p.inputId,
    type: 'text',
    inputMode: 'url',
    className: 'eimg_url_input',
    value: p.urlValue,
    placeholder: resolvePh(p),
    'aria-label': lbl(p.locale, 'editableImageUrlLabel'),
    'aria-invalid': hasErr ? 'true' : undefined,
    'aria-describedby': hasErr ? p.errorId : undefined,
    'data-testid': `${p.testId}-url-input`,
    onChange: p.onUrlInput,
    onPaste: p.onPaste,
    onDragOver: p.onDragOver,
    onDragLeave: p.onDragLeave,
    onDrop: p.onDrop,
  });
};

const renderFileInput = (
  p: EditableImageControlsProps
): ReactElement | null => {
  if (!p.fileId) return null;
  return createElement('input', {
    id: p.fileId,
    type: 'file',
    accept: p.accept ?? 'image/*',
    tabIndex: -1,
    'aria-hidden': 'true',
    className: 'eimg_file_input',
    'data-testid': `${p.testId}-file-input`,
    onChange: p.onFileChange,
  });
};

export function EditableImageControls(
  props: EditableImageControlsProps
): ReactElement {
  return (
    <>
      {renderFileInput(props)}
      <Box className="eimg_controls" data-testid={`${props.testId}-controls`}>
        {renderUrlInput(props)}
        {renderResetBtn(props)}
      </Box>
      {renderError(props)}
    </>
  );
}
