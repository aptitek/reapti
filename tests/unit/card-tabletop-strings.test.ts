import { describe, expect, it } from 'vitest';
import {
  CARD_TABLETOP_STRINGS,
  resolveCardTabletopString,
} from '../../src/i18n/card-tabletop-strings';

describe('card-tabletop-strings', () => {
  it('resolves English and French strings with full parity', () => {
    const enKeys = Object.keys(CARD_TABLETOP_STRINGS.en);
    const frKeys = Object.keys(CARD_TABLETOP_STRINGS.fr);
    expect(enKeys).toEqual(frKeys);
    expect(resolveCardTabletopString('en', 'cardHandLabel')).toBe(
      'Player card hand'
    );
    expect(resolveCardTabletopString('fr', 'cardHandLabel')).toBe(
      'Main de cartes du joueur'
    );
    expect(resolveCardTabletopString(undefined, 'cardDeckLabel')).toBe(
      'Card draw deck'
    );
    expect(resolveCardTabletopString('de', 'cardDeckLabel')).toBe(
      'Card draw deck'
    );
    expect(resolveCardTabletopString('fr', 'cardGridFullscreenClose')).toBe(
      'Fermer la vue plein écran'
    );
  });
});
