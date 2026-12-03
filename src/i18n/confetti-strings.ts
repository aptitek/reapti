import { createLocaleResolver } from './locales';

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

export const resolveConfettiString = createLocaleResolver(CONFETTI_STRINGS);
