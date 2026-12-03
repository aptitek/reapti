import { describe, expect, it } from 'vitest';
import { dateTimeFormat } from '../../../../src/lib/i18n/datetime.ts';

describe('dateTimeFormat', () => {
  it('resolves supported locale tags', () => {
    expect(dateTimeFormat.resolveLocaleTag('fr-FR')).toBe('fr');
    expect(dateTimeFormat.resolveLocaleTag('FR')).toBe('fr');
    expect(dateTimeFormat.resolveLocaleTag('en-FR')).toBe('en');
    expect(dateTimeFormat.resolveLocaleTag('en-US')).toBe('en');
    expect(dateTimeFormat.resolveLocaleTag(undefined)).toBe('en');
  });

  it('formats 24h and 12h clock times via Intl.DateTimeFormat', () => {
    expect(dateTimeFormat.formatClockTime(9, 5)).toBe('09:05');
    expect(dateTimeFormat.formatClockTime(14, 30, { locale: 'fr' })).toBe(
      '14:30'
    );
    expect(
      dateTimeFormat.formatClockTime(14, 30, { locale: 'en', hour12: true })
    ).toContain('2:30');
    expect(dateTimeFormat.formatClockTime(25, 65)).toBe('01:05');
  });

  it('formats humanized durations with native Intl.DurationFormat and graceful fallback', () => {
    expect(dateTimeFormat.formatDurationHuman(45, 'en')).toBe('45m');
    expect(dateTimeFormat.formatDurationHuman(120, 'en')).toBe('2h');
    expect(dateTimeFormat.formatDurationHuman(90, 'en')).toBe('1h 30m');
    expect(dateTimeFormat.formatDurationHuman(-5, 'en')).toBe('0m');
    expect(dateTimeFormat.formatDurationHuman(90, 'fr', 'short')).toContain(
      '1'
    );

    const original = Reflect.get(Intl, 'DurationFormat');
    Reflect.set(Intl, 'DurationFormat', undefined);
    expect(dateTimeFormat.formatDurationHuman(90, 'en')).toBe('1h 30m');
    expect(dateTimeFormat.formatDurationHuman(45, 'en')).toBe('45m');
    expect(dateTimeFormat.formatDurationHuman(120, 'en')).toBe('2h');
    Reflect.set(Intl, 'DurationFormat', function FakeDf() {
      return { format: () => 'custom-df' };
    });
    expect(dateTimeFormat.formatDurationHuman(90, 'en')).toBe('custom-df');
    Reflect.set(Intl, 'DurationFormat', function BadDf() {
      return { format: 123 };
    });
    expect(dateTimeFormat.formatDurationHuman(90, 'en')).toBe('1h 30m');
    Reflect.set(Intl, 'DurationFormat', original);
  });

  it('formats relative time and calendar dates via Intl', () => {
    expect(dateTimeFormat.formatRelativeTime(0, 'day', 'en')).toBe('today');
    expect(dateTimeFormat.formatRelativeTime(-1, 'day', 'en')).toBe(
      'yesterday'
    );
    expect(dateTimeFormat.formatRelativeTime(-1, 'day', 'fr')).toBe('hier');
    const date = new Date(Date.UTC(2026, 4, 15, 12));
    expect(dateTimeFormat.formatCalendarDate(date, 'en')).toContain('May');
    expect(dateTimeFormat.formatCalendarDate(date, 'en')).toContain('2026');
    expect(
      dateTimeFormat.formatCalendarDate(date, 'en', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        timeZone: 'UTC',
      })
    ).toContain('2026');
  });
});
