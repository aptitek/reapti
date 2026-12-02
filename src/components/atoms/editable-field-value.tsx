import type { ReactElement } from 'react';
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
  readonly testId: string;
  readonly hasError: boolean;
  readonly onEnterEdit: (e?: EditableTextFieldEvent) => void;
  readonly onInput: (e: EditableTextFieldEvent) => void;
  readonly onReadKeyDown: (e: EditableTextFieldKeyEvent) => void;
  readonly onEditKeyDown: (e: EditableTextFieldKeyEvent) => void;
  readonly onBlur: (e: EditableTextFieldEvent) => void;
};

const renderAffix = (text: string, cls: string, tid: string) =>
  text ? (
    <Box
      className={`etf_affix ${cls}`}
      contentEditable={false}
      data-testid={tid}
    >
      {text}
    </Box>
  ) : null;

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
    <Box className="etf_row">
      {renderAffix(props.affix.prefix, 'etf_prefix', `${props.testId}-prefix`)}
      {props.editing ? renderEditBox(props) : renderReadBox(props)}
      {renderAffix(
        props.affix.separator,
        'etf_separator',
        `${props.testId}-separator`
      )}
      {renderAffix(props.affix.suffix, 'etf_suffix', `${props.testId}-suffix`)}
    </Box>
  );
}
