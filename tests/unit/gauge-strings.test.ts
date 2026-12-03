import { describe, expect, it } from 'vitest';
import {
  GAUGE_STRINGS,
  resolveGaugeString,
} from '../../src/i18n/gauge-strings.ts';

describe('gauge-strings i18n', () => {
  it('resolves English defaults when locale is omitted or en', () => {
    expect(resolveGaugeString(undefined, 'waveGaugeLabel')).toBe(
      'Resource wave gauge'
    );
    expect(resolveGaugeString('en', 'arcGaugeLabel')).toBe(
      'Circular arc gauge'
    );
    expect(resolveGaugeString('en-US', 'tankGaugeLabel')).toBe(
      'Vertical tank gauge'
    );
    expect(resolveGaugeString('en', 'linearGaugeLabel')).toBe(
      'Linear progress gauge'
    );
    expect(resolveGaugeString('en', 'histogramLabel')).toBe(
      'Scrolling telemetry histogram'
    );
    expect(resolveGaugeString('en', 'collectingData')).toBe(
      'Collecting samples...'
    );
    expect(resolveGaugeString('en', 'emptySeries')).toBe('No activity yet');
  });

  it('resolves French translations when locale is fr', () => {
    expect(resolveGaugeString('fr', 'waveGaugeLabel')).toBe(
      'Jauge liquide de ressource'
    );
    expect(resolveGaugeString('fr', 'arcGaugeLabel')).toBe(
      'Jauge circulaire arquée'
    );
    expect(resolveGaugeString('de', 'arcGaugeLabel')).toBe(
      'Circular arc gauge'
    );
    expect(resolveGaugeString('es', 'waveGaugeLabel')).toBe(
      'Resource wave gauge'
    );
    expect(resolveGaugeString('fr', 'tankGaugeLabel')).toBe(
      'Jauge réservoir verticale'
    );
    expect(resolveGaugeString('fr', 'linearGaugeLabel')).toBe(
      'Barre de mesure linéaire'
    );
    expect(resolveGaugeString('fr', 'histogramLabel')).toBe(
      'Histogramme défilant réseau'
    );
    expect(resolveGaugeString('fr', 'collectingData')).toBe(
      'Collecte en cours...'
    );
    expect(resolveGaugeString('fr', 'emptySeries')).toBe('Aucune activité');
  });

  it('keeps en and fr dictionaries symmetric and distinct', () => {
    const enKeys = Object.keys(GAUGE_STRINGS.en);
    const frKeys = Object.keys(GAUGE_STRINGS.fr);
    expect(frKeys).toStrictEqual(enKeys);
    for (const key of enKeys as (keyof typeof GAUGE_STRINGS.en)[]) {
      expect(GAUGE_STRINGS.en[key]).not.toBe(GAUGE_STRINGS.fr[key]);
    }
  });
});
