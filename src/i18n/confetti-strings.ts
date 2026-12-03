import { resolveLocale } from './locales';

export const CONFETTI_STRINGS = {
  en: {
    confettiLabel: 'Animated confetti celebration canvas',
    confettiButtonLabel: 'Launch confetti celebration',
  },
  fr: {
    confettiLabel: 'Toile d’animation festive de confettis',
    confettiButtonLabel: 'Lancer une pluie de confettis',
  },
} as const;

export type ConfettiStringKey = keyof typeof CONFETTI_STRINGS.en;
export type ConfettiDictionary = Readonly<Record<ConfettiStringKey, string>>;

export function resolveConfettiString(
  locale: string | undefined,
  key: ConfettiStringKey
): string {
  return CONFETTI_STRINGS[resolveLocale(locale)][key];
}
