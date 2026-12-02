import type { ReactElement } from 'react';
import { M3eIcon } from '@m3e/react/icon';
import { M3eIconButton } from '@m3e/react/icon-button';
import { Box } from 'styled-system/jsx';
import { DEFAULT_LOCALE } from '../../i18n/locales';
import { resolveA11yString, type A11yStringKey } from '../../i18n/strings';
import type { EditableTextFieldEvent } from '../../theme/editable-text-field-state';

export type EditableFieldActionsProps = {
  readonly editing: boolean;
  readonly canEdit: boolean;
  readonly testId: string;
  readonly locale?: string;
  readonly onEnterEdit: (e?: EditableTextFieldEvent) => void;
  readonly onConfirm: (e?: EditableTextFieldEvent) => void;
  readonly onCancel: (e?: EditableTextFieldEvent) => void;
};

const lbl = (locale: string | undefined, k: A11yStringKey): string =>
  resolveA11yString(locale ?? DEFAULT_LOCALE, k);

const preventBlur = (e: { readonly preventDefault: () => void }) =>
  e.preventDefault();

const renderEditMode = (p: EditableFieldActionsProps): ReactElement => (
  <Box className="etf_actions">
    <M3eIconButton
      className="etf_icon_btn etf_confirm_btn"
      aria-label={lbl(p.locale, 'editableFieldConfirm')}
      data-testid={`${p.testId}-confirm-btn`}
      onMouseDown={preventBlur}
      onClick={p.onConfirm}
    >
      <M3eIcon name="check" aria-hidden="true" />
    </M3eIconButton>
    <M3eIconButton
      className="etf_icon_btn etf_cancel_btn"
      aria-label={lbl(p.locale, 'editableFieldCancel')}
      data-testid={`${p.testId}-cancel-btn`}
      onMouseDown={preventBlur}
      onClick={p.onCancel}
    >
      <M3eIcon name="close" aria-hidden="true" />
    </M3eIconButton>
  </Box>
);

export function EditableFieldActions(
  props: EditableFieldActionsProps
): ReactElement | null {
  if (!props.canEdit) return null;
  if (props.editing) return renderEditMode(props);
  return (
    <Box className="etf_actions">
      <M3eIconButton
        className="etf_icon_btn etf_edit_btn"
        aria-label={lbl(props.locale, 'editableFieldEdit')}
        data-testid={`${props.testId}-edit-btn`}
        onClick={props.onEnterEdit}
      >
        <M3eIcon name="edit_square" aria-hidden="true" />
      </M3eIconButton>
    </Box>
  );
}
