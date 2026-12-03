export const SUPPORTED_LOCALES = ['en', 'fr'] as const;

export type Locale = (typeof SUPPORTED_LOCALES)[number];

export const DEFAULT_LOCALE: Locale = 'en';

export function isSupportedLocale(value: string): boolean {
  return value === 'en' || value === 'fr';
}

export function resolveLocale(value?: string): Locale {
  return value === 'fr' ? 'fr' : DEFAULT_LOCALE;
}

export function createLocaleResolver<K extends string>(
  dict: Readonly<Record<Locale, Readonly<Record<K, string>>>>
): (locale: string | undefined, key: K) => string {
  return (locale, key) => dict[resolveLocale(locale)][key];
}
