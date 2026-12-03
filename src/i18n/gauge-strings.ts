import { resolveLocale } from './locales';

export const GAUGE_STRINGS = {
  en: {
    waveGaugeLabel: 'Resource wave gauge',
    arcGaugeLabel: 'Circular arc gauge',
    tankGaugeLabel: 'Vertical tank gauge',
    linearGaugeLabel: 'Linear progress gauge',
    histogramLabel: 'Scrolling telemetry histogram',
    collectingData: 'Collecting samples...',
    emptySeries: 'No activity yet',
  },
  fr: {
    waveGaugeLabel: 'Jauge liquide de ressource',
    arcGaugeLabel: 'Jauge circulaire arquée',
    tankGaugeLabel: 'Jauge réservoir verticale',
    linearGaugeLabel: 'Barre de mesure linéaire',
    histogramLabel: 'Histogramme défilant réseau',
    collectingData: 'Collecte en cours...',
    emptySeries: 'Aucune activité',
  },
} as const;

export type GaugeStringKey = keyof typeof GAUGE_STRINGS.en;

export function resolveGaugeString(
  locale: string | undefined,
  key: GaugeStringKey
): string {
  return GAUGE_STRINGS[resolveLocale(locale)][key];
}
