import { createElement, type ReactElement } from 'react';
import { M3eFab } from '@m3e/react/fab';
import { M3eFormField } from '@m3e/react/form-field';
import { M3eIcon } from '@m3e/react/icon';
import { M3eIconButton } from '@m3e/react/icon-button';
import { Box } from 'styled-system/jsx';
import { DEFAULT_LOCALE } from '../../i18n/locales';
import {
  resolveEditableImageString,
  type EditableImageStringKey,
} from '../../i18n/editable-image-strings';
import { resolveA11yString } from '../../i18n/strings';
import type {
  EditableImageEvent,
  EditableImageKeyEvent,
} from '../../theme/editable-image-handlers';
import type { EditableImageErrorKey } from '../../theme/editable-image-state';

export type EditableImageControlsProps = {
  readonly inputId: string;
  readonly fileId?: string;
  readonly accept?: string;
  readonly errorId: string;
  readonly testId: string;
  readonly editing?: boolean;
  readonly urlValue: string;
  readonly placeholder?: string;
  readonly locale?: string;
  readonly canReset?: boolean;
  readonly errorKey: EditableImageErrorKey | null;
  readonly actionsSlot?: ReactElement | null;
  readonly onUrlInput: (e: EditableImageEvent) => void;
  readonly onUrlKeyDown?: (e: EditableImageKeyEvent) => void;
  readonly onFileChange?: (e: EditableImageEvent) => void;
  readonly onPaste: (e: EditableImageEvent) => void;
  readonly onDragOver?: (e: EditableImageEvent) => void;
  readonly onDragLeave?: () => void;
  readonly onDrop?: (e: EditableImageEvent) => void;
  readonly onEnterEdit?: () => void;
  readonly onReset?: () => void;
};

const lbl = (locale: string | undefined, k: EditableImageStringKey): string =>
  resolveEditableImageString(locale ?? DEFAULT_LOCALE, k);

const renderError = (p: EditableImageControlsProps): ReactElement | null =>
  p.errorKey ? (
    <Box
      slot="error"
      id={p.errorId}
      role="alert"
      data-testid={`${p.testId}-error`}
    >
      {lbl(p.locale, p.errorKey)}
    </Box>
  ) : null;

const errAttrs = (p: EditableImageControlsProps) =>
  p.errorKey ? { 'aria-invalid': 'true', 'aria-describedby': p.errorId } : {};

const renderUrlInput = (p: EditableImageControlsProps, open: boolean) =>
  createElement('input', {
    id: p.inputId,
    type: 'text',
    inputMode: 'url',
    tabIndex: open ? 0 : -1,
    className: 'eimg_url_input',
    value: p.urlValue,
    placeholder: p.placeholder ?? lbl(p.locale, 'editableImageUrlPlaceholder'),
    'aria-label': lbl(p.locale, 'editableImageUrlLabel'),
    ...errAttrs(p),
    'data-testid': `${p.testId}-url-input`,
    onChange: p.onUrlInput,
    onKeyDown: p.onUrlKeyDown,
    onPaste: p.onPaste,
    onDragOver: p.onDragOver,
    onDragLeave: p.onDragLeave,
    onDrop: p.onDrop,
  });

const renderUrlField = (p: EditableImageControlsProps, open: boolean) => (
  <M3eFormField
    variant="outlined"
    error={Boolean(p.errorKey)}
    hideSubscript="auto"
    className="etf_form_field"
  >
    {renderUrlInput(p, open)}
    {renderError(p)}
  </M3eFormField>
);

const renderFile = (p: EditableImageControlsProps): ReactElement | null =>
  p.fileId
    ? createElement('input', {
        id: p.fileId,
        type: 'file',
        accept: p.accept ?? 'image/*',
        tabIndex: -1,
        'aria-hidden': 'true',
        className: 'eimg_file_input',
        'data-testid': `${p.testId}-file-input`,
        onChange: p.onFileChange,
      })
    : null;

const renderReset = (p: EditableImageControlsProps): ReactElement => (
  <M3eIconButton
    variant="outlined"
    className="etf_icon_btn etf_edit_btn eimg_reset_btn"
    disabled={!p.canReset}
    aria-label={lbl(p.locale, 'editableImageReset')}
    data-testid={`${p.testId}-reset-btn`}
    onClick={p.onReset}
  >
    <M3eIcon name="restart_alt" aria-hidden="true" />
  </M3eIconButton>
);

const renderEditFab = (p: EditableImageControlsProps): ReactElement => (
  <M3eFab
    size="small"
    variant="primary-container"
    className="eimg_edit_fab"
    aria-label={resolveA11yString(p.locale, 'editableFieldEdit')}
    data-testid={`${p.testId}-edit-btn`}
    onClick={p.onEnterEdit}
  >
    <M3eIcon name="edit_square" aria-hidden="true" />
  </M3eFab>
);

const renderCorner = (p: EditableImageControlsProps, open: boolean) => (
  <Box className="eimg_pencil etf_actions" data-testid={`${p.testId}-pencil`}>
    {open ? renderReset(p) : renderEditFab(p)}
  </Box>
);

export function EditableImageControls(
  props: EditableImageControlsProps
): ReactElement {
  const open = props.editing !== false;
  return (
    <>
      {renderCorner(props, open)}
      {renderFile(props)}
      <Box
        className="eimg_popover"
        data-open={String(open)}
        aria-hidden={open ? undefined : 'true'}
        data-testid={`${props.testId}-popover`}
      >
        <Box className="eimg_controls" data-testid={`${props.testId}-controls`}>
          {renderUrlField(props, open)}
          {open ? props.actionsSlot : null}
        </Box>
      </Box>
    </>
  );
}
