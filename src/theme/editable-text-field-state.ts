import {
  editableTextFieldSecurity,
  type EditableAffixConfig,
  type EditableChangeDetail,
  type EditableTextVariant,
  type EditableValidationConfig,
  type EditableValidationMode,
  type EditableValidationResult,
} from './editable-text-field-security';

export type EditableTextFieldProps = {
  readonly id?: string;
  readonly label?: string;
  readonly value?: string;
  readonly defaultValue?: string;
  readonly placeholder?: string;
  readonly textVariant?: EditableTextVariant;
  readonly prefix?: string;
  readonly separator?: string;
  readonly suffix?: string;
  readonly validationMode?: EditableValidationMode;
  readonly required?: boolean;
  readonly minLength?: number;
  readonly maxLength?: number;
  readonly pattern?: RegExp;
  readonly validate?: (editable: string, full: string) => string | null;
  readonly disabled?: boolean;
  readonly readOnly?: boolean;
  readonly commitOnBlur?: boolean;
  readonly defaultEditing?: boolean;
  readonly locale?: string;
  readonly ariaLabel?: string;
  readonly className?: string;
  readonly dataTestId?: string;
  readonly onChange?: (fullValue: string, detail: EditableChangeDetail) => void;
  readonly onEditingChange?: (editing: boolean) => void;
  readonly onTamperAttempt?: (raw: string) => void;
};

export type EditableTextFieldState = {
  readonly editing: boolean;
  readonly committed: string;
  readonly seedDraft: string;
  readonly liveDraft: string;
  readonly error: EditableValidationResult | null;
  readonly tampered: boolean;
};

export type EditableTextFieldEvent = {
  readonly currentTarget?: unknown;
  readonly relatedTarget?: unknown;
};

export type EditableTextFieldKeyEvent = EditableTextFieldEvent & {
  readonly key: string;
  readonly preventDefault: () => void;
};

const sec = editableTextFieldSecurity;
const str = (v?: string): string => v ?? '';
const clampMin = (n?: number): number => Math.max(0, Math.floor(n ?? 0));

const resolveAffixConfig = (
  p: EditableTextFieldProps
): EditableAffixConfig => ({
  prefix: str(p.prefix),
  separator: str(p.separator),
  suffix: str(p.suffix),
});

const resolveValidationConfig = (
  p: EditableTextFieldProps
): EditableValidationConfig => ({
  mode: p.validationMode ?? 'text',
  required: Boolean(p.required),
  minLength: clampMin(p.minLength),
  maxLength: clampMin(p.maxLength),
  pattern: p.pattern,
  validate: p.validate,
});

const resolveBaseId = (p: EditableTextFieldProps): string =>
  p.id ?? p.dataTestId ?? 'editable-text-field';

const resolveFieldIds = (p: EditableTextFieldProps) => {
  const base = resolveBaseId(p);
  return {
    rootId: base,
    labelId: `${base}-label`,
    errorId: `${base}-error`,
    testId: p.dataTestId ?? 'editable-text-field',
  };
};

const makeState = (editing: boolean, text: string): EditableTextFieldState => ({
  editing,
  committed: text,
  seedDraft: text,
  liveDraft: text,
  error: null,
  tampered: false,
});

const createInitialState = (
  p: EditableTextFieldProps,
  affix: EditableAffixConfig
): EditableTextFieldState =>
  makeState(
    Boolean(p.defaultEditing),
    sec.extractEditableSegment(p.value ?? p.defaultValue ?? '', affix)
  );

const canEditField = (p: EditableTextFieldProps): boolean =>
  !p.disabled && !p.readOnly;

const notifyCommit = (
  p: EditableTextFieldProps,
  full: string,
  detail: EditableChangeDetail
): void => {
  p.onChange?.(full, detail);
  p.onEditingChange?.(false);
};

const applyCommit = (
  p: EditableTextFieldProps,
  st: EditableTextFieldState,
  rawDraft: string
): EditableTextFieldState => {
  const affix = resolveAffixConfig(p);
  const res = sec.validateEditableValue(
    rawDraft,
    affix,
    resolveValidationConfig(p)
  );
  if (!res.valid) return { ...st, liveDraft: rawDraft, error: res };
  const san = sec.sanitizeEditableInput(rawDraft, affix);
  const full = sec.composeFullValue(san.value, affix);
  notifyCommit(p, full, {
    editableValue: san.value,
    fullValue: full,
    tampered: st.tampered || san.tampered,
  });
  return makeState(false, san.value);
};

const applyCancel = (
  p: EditableTextFieldProps,
  committed: string
): EditableTextFieldState => {
  p.onEditingChange?.(false);
  return makeState(false, committed);
};

const canEnterEdit = (
  p: EditableTextFieldProps,
  st: EditableTextFieldState
): boolean => canEditField(p) && !st.editing;

const applyEnterEdit = (
  p: EditableTextFieldProps,
  st: EditableTextFieldState,
  committed: string
): EditableTextFieldState => {
  if (!canEnterEdit(p, st)) return st;
  p.onEditingChange?.(true);
  return makeState(true, committed);
};

const notifyTamper = (
  p: EditableTextFieldProps,
  raw: string,
  tampered: boolean
): void => (tampered ? p.onTamperAttempt?.(raw) : undefined);

const applyInput = (
  p: EditableTextFieldProps,
  st: EditableTextFieldState,
  raw: string
): EditableTextFieldState => {
  const affix = resolveAffixConfig(p);
  const san = sec.sanitizeEditableInput(raw, affix);
  notifyTamper(p, raw, san.tampered);
  const check = sec.validateEditableValue(
    raw,
    affix,
    resolveValidationConfig(p)
  );
  return {
    ...st,
    liveDraft: raw,
    tampered: st.tampered || san.tampered,
    error: check.valid ? null : check,
  };
};

export const editableTextFieldState = {
  resolveAffixConfig,
  resolveValidationConfig,
  resolveFieldIds,
  createInitialState,
  canEditField,
  applyCommit,
  applyCancel,
  applyEnterEdit,
  applyInput,
};
