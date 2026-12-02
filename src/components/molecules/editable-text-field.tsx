import React, { type ReactElement } from 'react';
import { M3eIcon } from '@m3e/react/icon';
import { Box } from 'styled-system/jsx';
import { DEFAULT_LOCALE } from '../../i18n/locales';
import { resolveA11yString, type A11yStringKey } from '../../i18n/strings';
import {
  editableTextFieldSecurity,
  type EditableValidationResult,
} from '../../theme/editable-text-field-security';
import { editableTextFieldHandlers } from '../../theme/editable-text-field-handlers';
import {
  editableTextFieldState,
  type EditableTextFieldProps,
} from '../../theme/editable-text-field-state';
import {
  EditableFieldActions,
  type EditableFieldActionsProps,
} from '../atoms/editable-field-actions';
import {
  EditableFieldValue,
  type EditableFieldValueProps,
} from '../atoms/editable-field-value';

export {
  EditableFieldActions,
  EditableFieldValue,
  type EditableFieldActionsProps,
  type EditableFieldValueProps,
};

type Ctx = ReturnType<typeof editableTextFieldHandlers.createFieldHandlers> & {
  readonly affix: ReturnType<typeof editableTextFieldState.resolveAffixConfig>;
  readonly ids: ReturnType<typeof editableTextFieldState.resolveFieldIds>;
  readonly state: ReturnType<typeof editableTextFieldState.createInitialState>;
  readonly displayText: string;
  readonly canEdit: boolean;
};

const lbl = (p: EditableTextFieldProps, k: A11yStringKey): string =>
  resolveA11yString(p.locale ?? DEFAULT_LOCALE, k);
const rootCls = (c?: string) => (c ? `etf ${c}` : 'etf');
const resolveAria = (p: EditableTextFieldProps) =>
  p.ariaLabel ?? p.label ?? lbl(p, 'editableFieldLabel');

const pickErrText = (
  p: EditableTextFieldProps,
  err: EditableValidationResult
): string | null =>
  err.customError ?? (err.errorKey ? lbl(p, err.errorKey) : null);

const resolveErrorText = (
  p: EditableTextFieldProps,
  err: EditableValidationResult | null
): string | null => (err && !err.valid ? pickErrText(p, err) : null);

const renderError = (id: string, tid: string, text: string | null) =>
  text ? (
    <Box
      id={id}
      className="etf_error"
      role="alert"
      aria-live="polite"
      data-testid={`${tid}-error`}
    >
      <M3eIcon name="error" aria-hidden="true" />
      {text}
    </Box>
  ) : null;

const renderValueSlot = (p: EditableTextFieldProps, ctx: Ctx, err: boolean) => (
  <EditableFieldValue
    affix={ctx.affix}
    editing={ctx.state.editing}
    canEdit={ctx.canEdit}
    displayText={ctx.displayText}
    seedDraft={ctx.state.seedDraft}
    placeholderText={p.placeholder ?? lbl(p, 'editableFieldEmpty')}
    ariaName={resolveAria(p)}
    errorId={ctx.ids.errorId}
    testId={ctx.ids.testId}
    hasError={err}
    onEnterEdit={ctx.onEnterEdit}
    onInput={ctx.onInput}
    onReadKeyDown={ctx.onReadKeyDown}
    onEditKeyDown={ctx.onEditKeyDown}
    onBlur={ctx.onBlur}
  />
);

const renderFrame = (p: EditableTextFieldProps, ctx: Ctx, err: boolean) => (
  <Box className="etf_frame" data-testid={`${ctx.ids.testId}-frame`}>
    <Box
      id={ctx.ids.labelId}
      className="etf_label"
      data-testid={`${ctx.ids.testId}-label`}
    >
      {p.label ?? lbl(p, 'editableFieldLabel')}
    </Box>
    {renderValueSlot(p, ctx, err)}
    <EditableFieldActions
      editing={ctx.state.editing}
      canEdit={ctx.canEdit}
      testId={ctx.ids.testId}
      locale={p.locale}
      onEnterEdit={ctx.onEnterEdit}
      onConfirm={ctx.onConfirm}
      onCancel={ctx.onCancel}
    />
  </Box>
);

const renderRoot = (p: EditableTextFieldProps, ctx: Ctx): ReactElement => {
  const err = resolveErrorText(p, ctx.state.error);
  return (
    <Box
      id={ctx.ids.rootId}
      className={rootCls(p.className)}
      role="group"
      aria-labelledby={ctx.ids.labelId}
      data-variant={p.textVariant ?? 'bodyLarge'}
      data-editing={String(ctx.state.editing)}
      data-invalid={String(Boolean(err))}
      data-disabled={String(Boolean(p.disabled))}
      data-readonly={String(Boolean(p.readOnly))}
      data-testid={ctx.ids.testId}
    >
      {renderFrame(p, ctx, Boolean(err))}
      {renderError(ctx.ids.errorId, ctx.ids.testId, err)}
    </Box>
  );
};

export function EditableTextField(props: EditableTextFieldProps): ReactElement {
  const affix = editableTextFieldState.resolveAffixConfig(props);
  const [state, setState] = React.useState(() =>
    editableTextFieldState.createInitialState(props, affix)
  );
  const committed =
    props.value === undefined
      ? state.committed
      : editableTextFieldSecurity.extractEditableSegment(props.value, affix);
  return renderRoot(props, {
    affix,
    ids: editableTextFieldState.resolveFieldIds(props),
    state,
    displayText: committed,
    canEdit: editableTextFieldState.canEditField(props),
    ...editableTextFieldHandlers.createFieldHandlers(props, state, {
      committed,
      setState,
    }),
  });
}
