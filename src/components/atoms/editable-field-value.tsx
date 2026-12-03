import { M3eFormField } from '@m3e/react/form-field';
import { createElement, type ReactElement } from 'react';
import { Box } from 'styled-system/jsx';
import type { EditableAffixConfig } from '../../theme/editable-text-field-security';
import type {
  EditableTextFieldEvent,
  EditableTextFieldKeyEvent,
} from '../../theme/editable-text-field-state';

export type EditableFieldValueProps = {
  readonly affix: EditableAffixConfig;
  readonly editing: boolean;
  readonly canEdit: boolean;
  readonly displayText: string;
  readonly seedDraft: string;
  readonly placeholderText: string;
  readonly ariaName: string;
  readonly errorId: string;
  readonly errorText?: string | null;
  readonly testId: string;
  readonly hasError: boolean;
  readonly onEnterEdit: (e?: EditableTextFieldEvent) => void;
  readonly onInput: (e: EditableTextFieldEvent) => void;
  readonly onReadKeyDown: (e: EditableTextFieldKeyEvent) => void;
  readonly onEditKeyDown: (e: EditableTextFieldKeyEvent) => void;
  readonly onBlur?: (e: EditableTextFieldEvent) => void;
};

const renderPart = (text: string, cls: string, tid: string) =>
  text ? (
    <Box className={cls} data-testid={tid}>
      {text}
    </Box>
  ) : null;

const renderPrefix = (text: string, tid: string) =>
  text ? (
    <Box
      slot="prefix-text"
      className="etf_affix etf_prefix"
      contentEditable={false}
      data-testid={`${tid}-prefix`}
    >
      {text}
    </Box>
  ) : null;

const renderSuffix = (affix: EditableAffixConfig, tid: string) => {
  if (!affix.separator && !affix.suffix) return null;
  return (
    <Box
      slot="suffix-text"
      className="etf_affix etf_suffix_group"
      contentEditable={false}
    >
      {renderPart(affix.separator, 'etf_separator', `${tid}-separator`)}
      {renderPart(affix.suffix, 'etf_suffix', `${tid}-suffix`)}
    </Box>
  );
};

const renderError = (
  text: string | null | undefined,
  errorId: string,
  tid: string
) =>
  text ? (
    <Box
      slot="error"
      id={errorId}
      role="alert"
      aria-live="polite"
      data-testid={`${tid}-error`}
    >
      {text}
    </Box>
  ) : null;

const renderValidityProxy = () =>
  createElement('input', {
    type: 'text',
    tabIndex: -1,
    'aria-hidden': 'true',
    className: 'etf_validity_proxy',
  });

const renderEditBox = (p: EditableFieldValueProps): ReactElement => (
  <Box
    className="etf_value"
    role="textbox"
    tabIndex={0}
    contentEditable="plaintext-only"
    suppressContentEditableWarning
    aria-label={p.ariaName}
    aria-multiline="false"
    aria-invalid={p.hasError ? 'true' : undefined}
    aria-describedby={p.hasError ? p.errorId : undefined}
    data-empty="false"
    data-testid={`${p.testId}-value`}
    onInput={p.onInput}
    onKeyDown={p.onEditKeyDown}
    onBlur={p.onBlur}
  >
    {p.seedDraft}
  </Box>
);

const renderReadBox = (p: EditableFieldValueProps): ReactElement => {
  const empty = p.displayText.length === 0;
  const shown = empty ? p.placeholderText : p.displayText;
  const tid = `${p.testId}-value`;
  if (!p.canEdit) {
    return (
      <Box className="etf_value" data-empty={String(empty)} data-testid={tid}>
        {shown}
      </Box>
    );
  }
  return (
    <Box
      className="etf_value"
      role="button"
      tabIndex={0}
      aria-label={`${p.ariaName}: ${shown}`}
      data-empty={String(empty)}
      data-testid={tid}
      onClick={p.onEnterEdit}
      onKeyDown={p.onReadKeyDown}
    >
      {shown}
    </Box>
  );
};

export function EditableFieldValue(
  props: EditableFieldValueProps
): ReactElement {
  return (
    <M3eFormField
      variant="outlined"
      floatLabel="always"
      error={props.hasError}
      hideSubscript="auto"
      className="etf_row etf_form_field"
    >
      {renderValidityProxy()}
      {renderPrefix(props.affix.prefix, props.testId)}
      {props.editing ? renderEditBox(props) : renderReadBox(props)}
      {renderSuffix(props.affix, props.testId)}
      {renderError(props.errorText, props.errorId, props.testId)}
    </M3eFormField>
  );
}
