import { scalarMath } from '../math/scalar.ts';

export type SupportedLocaleTag = 'en' | 'fr';
export type DurationDisplayStyle = 'narrow' | 'short' | 'long';

export interface ClockFormatOptions {
  readonly locale?: string;
  readonly hour12?: boolean;
}

interface DurationInput {
  readonly hours?: number;
  readonly minutes?: number;
}

function resolveLocaleTag(locale?: string): SupportedLocaleTag {
  return locale?.toLowerCase().startsWith('fr') ? 'fr' : 'en';
}

function formatClockTime(
  hours: number,
  minutes: number,
  options: ClockFormatOptions = {}
): string {
  const h = scalarMath.wrapMod(Math.trunc(hours), 24);
  const m = scalarMath.wrapMod(Math.trunc(minutes), 60);
  const refDate = new Date(Date.UTC(2024, 0, 1, h, m));
  const tag = resolveLocaleTag(options.locale);
  return new Intl.DateTimeFormat(tag, {
    hour: options.hour12 ? 'numeric' : '2-digit',
    minute: '2-digit',
    hour12: Boolean(options.hour12),
    timeZone: 'UTC',
  }).format(refDate);
}

function buildDurationInput(totalMinutes: number): DurationInput {
  const safe = Math.max(0, Math.round(totalMinutes));
  const hours = Math.floor(safe / 60);
  const minutes = safe % 60;
  if (hours === 0) return { minutes };
  if (minutes === 0) return { hours };
  return { hours, minutes };
}

function isRecordObject(value: unknown): boolean {
  return typeof value === 'object' && value !== null;
}

function invokeFormatMethod(
  inst: unknown,
  input: DurationInput
): string | null {
  if (!isRecordObject(inst)) return null;
  const fn: unknown = Reflect.get(Object(inst), 'format');
  return typeof fn === 'function'
    ? String(Reflect.apply(fn, inst, [input]))
    : null;
}

function formatWithIntlDuration(
  tag: SupportedLocaleTag,
  style: DurationDisplayStyle,
  input: DurationInput
): string | null {
  const ctor: unknown = Reflect.get(Intl, 'DurationFormat');
  if (typeof ctor !== 'function') return null;
  const opts =
    input.hours === undefined ? { style, minutesDisplay: 'always' } : { style };
  return invokeFormatMethod(Reflect.construct(ctor, [tag, opts]), input);
}

function formatFallbackDuration(input: DurationInput): string {
  const parts = [
    input.hours ? `${input.hours}h` : '',
    input.minutes !== undefined ? `${input.minutes}m` : '',
  ];
  return parts.filter(Boolean).join(' ');
}

function formatDurationHuman(
  totalMinutes: number,
  locale?: string,
  style: DurationDisplayStyle = 'narrow'
): string {
  const tag = resolveLocaleTag(locale);
  const input = buildDurationInput(totalMinutes);
  return (
    formatWithIntlDuration(tag, style, input) ?? formatFallbackDuration(input)
  );
}

function formatRelativeTime(
  value: number,
  unit: Intl.RelativeTimeFormatUnit,
  locale?: string
): string {
  const tag = resolveLocaleTag(locale);
  return new Intl.RelativeTimeFormat(tag, { numeric: 'auto' }).format(
    value,
    unit
  );
}

function formatCalendarDate(
  date: Date,
  locale?: string,
  options: Intl.DateTimeFormatOptions = { dateStyle: 'medium' }
): string {
  const tag = resolveLocaleTag(locale);
  return new Intl.DateTimeFormat(tag, options).format(date);
}

export const dateTimeFormat = {
  resolveLocaleTag,
  formatClockTime,
  formatDurationHuman,
  formatRelativeTime,
  formatCalendarDate,
} as const;
