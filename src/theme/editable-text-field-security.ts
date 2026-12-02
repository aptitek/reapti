export type EditableTextVariant =
  | 'displayLarge'
  | 'displayMedium'
  | 'displaySmall'
  | 'headlineLarge'
  | 'headlineMedium'
  | 'headlineSmall'
  | 'titleLarge'
  | 'titleMedium'
  | 'titleSmall'
  | 'bodyLarge'
  | 'bodyMedium'
  | 'bodySmall'
  | 'labelLarge'
  | 'labelMedium'
  | 'labelSmall';

export type EditableValidationMode = 'text' | 'email' | 'slug' | 'numeric';

export type EditableErrorKey =
  | 'editableFieldErrRequired'
  | 'editableFieldErrMinLength'
  | 'editableFieldErrMaxLength'
  | 'editableFieldErrEmail'
  | 'editableFieldErrFormat'
  | 'editableFieldErrTamper';

export type EditableAffixConfig = {
  readonly prefix: string;
  readonly separator: string;
  readonly suffix: string;
};

export type EditableValidationConfig = {
  readonly mode: EditableValidationMode;
  readonly required: boolean;
  readonly minLength: number;
  readonly maxLength: number;
  readonly pattern?: RegExp;
  readonly validate?: (editable: string, full: string) => string | null;
};

export type EditableTamperReason = 'unsafeChars' | 'separatorInjection';

export type EditableSanitizeResult = {
  readonly value: string;
  readonly tampered: boolean;
  readonly reason: EditableTamperReason | null;
};

export type EditableValidationResult = {
  readonly valid: boolean;
  readonly errorKey: EditableErrorKey | null;
  readonly customError: string | null;
};

export type EditableChangeDetail = {
  readonly editableValue: string;
  readonly fullValue: string;
  readonly tampered: boolean;
};

const EMAIL_LOCAL_RE = /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+$/;
const DOMAIN_LABEL_RE = /^[A-Za-z0-9-]+$/;
const SLUG_PART_RE = /^[a-z0-9]+$/;
const NUMERIC_RE = /^\d+$/;

const UNSAFE_RANGES: readonly (readonly [number, number])[] = [
  [0x0000, 0x001f],
  [0x007f, 0x007f],
  [0x200b, 0x200f],
  [0x202a, 0x202e],
  [0x2066, 0x2069],
  [0xfeff, 0xfeff],
];

const isUnsafeCode = (c: number): boolean =>
  UNSAFE_RANGES.some(([lo, hi]) => c >= lo && c <= hi);

const stripUnsafeChars = (raw: string): string =>
  Array.from(raw)
    .filter((ch) => !isUnsafeCode(ch.charCodeAt(0)))
    .join('');

const countOccurrences = (haystack: string, needle: string): number =>
  needle.length === 0 ? 0 : haystack.split(needle).length - 1;

const stripSeparator = (raw: string, separator: string): string =>
  separator.length === 0 ? raw : raw.split(separator).join('');

const sanitizeEditableInput = (
  raw: string,
  affix: EditableAffixConfig
): EditableSanitizeResult => {
  const cleanChars = stripUnsafeChars(raw);
  const cleanSep = stripSeparator(cleanChars, affix.separator);
  if (cleanSep !== cleanChars) {
    return { value: cleanSep, tampered: true, reason: 'separatorInjection' };
  }
  const hadUnsafe = cleanChars !== raw;
  return {
    value: cleanSep,
    tampered: hadUnsafe,
    reason: hadUnsafe ? 'unsafeChars' : null,
  };
};

const composeFullValue = (
  editableValue: string,
  affix: EditableAffixConfig
): string => `${affix.prefix}${editableValue}${affix.separator}${affix.suffix}`;

const verifyComposedIntegrity = (
  editableValue: string,
  fullValue: string,
  affix: EditableAffixConfig
): boolean => {
  const expected = composeFullValue(editableValue, affix);
  if (fullValue !== expected) return false;
  const sepExpected =
    countOccurrences(affix.prefix, affix.separator) +
    countOccurrences(affix.suffix, affix.separator) +
    (affix.separator.length > 0 ? 1 : 0);
  return countOccurrences(fullValue, affix.separator) === sepExpected;
};

const stripFixedPrefix = (raw: string, prefix: string): string =>
  prefix.length > 0 && raw.startsWith(prefix) ? raw.slice(prefix.length) : raw;

const stripFixedTail = (raw: string, tail: string): string =>
  tail.length > 0 && raw.endsWith(tail) ? raw.slice(0, -tail.length) : raw;

const extractEditableSegment = (
  fullOrEditable: string,
  affix: EditableAffixConfig
): string =>
  stripFixedTail(
    stripFixedPrefix(fullOrEditable, affix.prefix),
    `${affix.separator}${affix.suffix}`
  );

const hasInvalidDots = (s: string): boolean =>
  s.startsWith('.') || s.endsWith('.') || s.includes('..');

const isValidEmailLocal = (local: string): boolean =>
  EMAIL_LOCAL_RE.test(local) && !hasInvalidDots(local);

const isValidEmailDomain = (domain: string): boolean => {
  const labels = domain.split('.');
  return labels.length >= 2 && labels.every((l) => DOMAIN_LABEL_RE.test(l));
};

const isValidEmail = (value: string): boolean => {
  const parts = value.split('@');
  if (parts.length !== 2) return false;
  return (
    isValidEmailLocal(String(parts[0])) && isValidEmailDomain(String(parts[1]))
  );
};

const isValidSlug = (value: string): boolean =>
  value.split('-').every((part) => SLUG_PART_RE.test(part));

const MODE_CHECKS: Readonly<
  Record<
    EditableValidationMode,
    (e: string, f: string) => EditableErrorKey | null
  >
> = {
  text: () => null,
  email: (_, f) => (isValidEmail(f) ? null : 'editableFieldErrEmail'),
  slug: (e) => (isValidSlug(e) ? null : 'editableFieldErrFormat'),
  numeric: (e) => (NUMERIC_RE.test(e) ? null : 'editableFieldErrFormat'),
};

const isTooShort = (val: string, min: number): boolean =>
  val.length > 0 && val.length < min;

const isTooLong = (val: string, max: number): boolean =>
  max > 0 && val.length > max;

const checkLength = (
  val: string,
  cfg: EditableValidationConfig
): EditableErrorKey | null => {
  if (isTooShort(val, cfg.minLength)) return 'editableFieldErrMinLength';
  return isTooLong(val, cfg.maxLength) ? 'editableFieldErrMaxLength' : null;
};

const checkPattern = (val: string, pat?: RegExp): EditableErrorKey | null =>
  pat && !pat.test(val) ? 'editableFieldErrFormat' : null;

const checkFormat = (
  val: string,
  full: string,
  cfg: EditableValidationConfig
): EditableErrorKey | null => {
  if (val.length === 0) return null;
  return MODE_CHECKS[cfg.mode](val, full) ?? checkPattern(val, cfg.pattern);
};

const okResult: EditableValidationResult = {
  valid: true,
  errorKey: null,
  customError: null,
};

const failKey = (errorKey: EditableErrorKey): EditableValidationResult => ({
  valid: false,
  errorKey,
  customError: null,
});

const runCustom = (
  val: string,
  full: string,
  fn: (e: string, f: string) => string | null
): EditableValidationResult => {
  const custom = fn(val, full);
  return custom
    ? { valid: false, errorKey: null, customError: custom }
    : okResult;
};

const checkCustom = (
  val: string,
  full: string,
  cfg: EditableValidationConfig
): EditableValidationResult =>
  val.length > 0 && cfg.validate
    ? runCustom(val, full, cfg.validate)
    : okResult;

const checkRequired = (
  val: string,
  required: boolean
): EditableErrorKey | null =>
  required && val.trim().length === 0 ? 'editableFieldErrRequired' : null;

const checkTamper = (
  san: EditableSanitizeResult,
  full: string,
  affix: EditableAffixConfig
): EditableErrorKey | null =>
  san.reason === 'separatorInjection' ||
  !verifyComposedIntegrity(san.value, full, affix)
    ? 'editableFieldErrTamper'
    : null;

const checkConstraints = (
  val: string,
  full: string,
  cfg: EditableValidationConfig
): EditableErrorKey | null =>
  checkRequired(val, cfg.required) ??
  checkLength(val, cfg) ??
  checkFormat(val, full, cfg);

const validateEditableValue = (
  raw: string,
  affix: EditableAffixConfig,
  cfg: EditableValidationConfig
): EditableValidationResult => {
  const san = sanitizeEditableInput(raw, affix);
  const full = composeFullValue(san.value, affix);
  const errKey =
    checkTamper(san, full, affix) ?? checkConstraints(san.value, full, cfg);
  return errKey ? failKey(errKey) : checkCustom(san.value, full, cfg);
};

export const editableTextFieldSecurity = {
  stripUnsafeChars,
  sanitizeEditableInput,
  composeFullValue,
  verifyComposedIntegrity,
  extractEditableSegment,
  isValidEmail,
  validateEditableValue,
};
