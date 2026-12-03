import type { ReactElement } from 'react';
import { M3eButton } from '@m3e/react/button';
import { M3eIcon } from '@m3e/react/icon';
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
  readonly onBlur?: (e: EditableTextFieldEvent) => void;
};

type ActionBtnSpec = {
  readonly variant: 'filled' | 'outlined' | 'tonal' | 'text';
  readonly cls: string;
  readonly icon: string;
  readonly label: string;
  readonly testId: string;
  readonly onMouseDown?: (e: { readonly preventDefault: () => void }) => void;
  readonly onClick: (e?: EditableTextFieldEvent) => void;
  readonly onBlur?: (e: EditableTextFieldEvent) => void;
};

const lbl = (locale: string | undefined, k: A11yStringKey): string =>
  resolveA11yString(locale ?? DEFAULT_LOCALE, k);

const preventBlur = (e: { readonly preventDefault: () => void }) =>
  e.preventDefault();

const renderActionBtn = (s: ActionBtnSpec): ReactElement => (
  <M3eButton
    variant={s.variant}
    size="extra-small"
    className={`etf_action_btn ${s.cls}`}
    aria-label={s.label}
    data-testid={s.testId}
    onMouseDown={s.onMouseDown}
    onClick={s.onClick}
    onBlur={s.onBlur}
  >
    <M3eIcon name={s.icon} aria-hidden="true" />
  </M3eButton>
);

const renderEditMode = (p: EditableFieldActionsProps): ReactElement => (
  <Box className="etf_actions">
    {renderActionBtn({
      variant: 'tonal',
      cls: 'etf_confirm_btn',
      icon: 'check',
      label: lbl(p.locale, 'editableFieldConfirm'),
      testId: `${p.testId}-confirm-btn`,
      onMouseDown: preventBlur,
      onClick: p.onConfirm,
      onBlur: p.onBlur,
    })}
    {renderActionBtn({
      variant: 'text',
      cls: 'etf_cancel_btn',
      icon: 'close',
      label: lbl(p.locale, 'editableFieldCancel'),
      testId: `${p.testId}-cancel-btn`,
      onMouseDown: preventBlur,
      onClick: p.onCancel,
      onBlur: p.onBlur,
    })}
  </Box>
);

export function EditableFieldActions(
  props: EditableFieldActionsProps
): ReactElement | null {
  if (!props.canEdit) return null;
  if (props.editing) return renderEditMode(props);
  return (
    <Box className="etf_actions">
      {renderActionBtn({
        variant: 'text',
        cls: 'etf_edit_btn',
        icon: 'edit_square',
        label: lbl(props.locale, 'editableFieldEdit'),
        testId: `${props.testId}-edit-btn`,
        onClick: props.onEnterEdit,
      })}
    </Box>
  );
}
