import { describe, expect, it } from 'vitest';
import {
  CONFETTI_STRINGS,
  resolveConfettiString,
} from '../../src/i18n/confetti-strings.ts';

describe('Confetti i18n Strings', () => {
  it('resolves English and French confetti labels with distinct translations', () => {
    expect(resolveConfettiString('en', 'confettiLabel')).toBe(
      CONFETTI_STRINGS.en.confettiLabel
    );
    expect(resolveConfettiString('en', 'confettiButtonLabel')).toBe(
      CONFETTI_STRINGS.en.confettiButtonLabel
    );
    expect(resolveConfettiString('fr', 'confettiLabel')).toBe(
      CONFETTI_STRINGS.fr.confettiLabel
    );
    expect(resolveConfettiString('fr', 'confettiButtonLabel')).toBe(
      CONFETTI_STRINGS.fr.confettiButtonLabel
    );
    expect(resolveConfettiString(undefined, 'confettiLabel')).toBe(
      CONFETTI_STRINGS.en.confettiLabel
    );
    expect(resolveConfettiString('es', 'confettiLabel')).toBe(
      CONFETTI_STRINGS.en.confettiLabel
    );
    expect(CONFETTI_STRINGS.en.confettiLabel).not.toBe(
      CONFETTI_STRINGS.fr.confettiLabel
    );
    expect(CONFETTI_STRINGS.en.confettiButtonLabel).not.toBe(
      CONFETTI_STRINGS.fr.confettiButtonLabel
    );
  });
});
