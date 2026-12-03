import { describe, expect, it } from 'vitest';
import {
  EDITABLE_IMAGE_STRINGS,
  resolveEditableImageString,
} from '../../src/i18n/editable-image-strings';

describe('editable-image-strings i18n', () => {
  it('resolves English and French strings and maintains full key parity with distinct translations', () => {
    expect(resolveEditableImageString('en', 'editableImageLabel')).toBe(
      'Editable image'
    );
    expect(resolveEditableImageString('fr', 'editableImageLabel')).toBe(
      'Image modifiable'
    );
    expect(resolveEditableImageString(undefined, 'editableImageReset')).toBe(
      'Restore default picture'
    );
    expect(resolveEditableImageString('de', 'editableImageLoading')).toBe(
      'Loading picture'
    );
    expect(resolveEditableImageString('es', 'editableImageAlt')).toBe(
      'Preview graphic'
    );

    const enKeys = Object.keys(EDITABLE_IMAGE_STRINGS.en).toSorted();
    const frKeys = Object.keys(EDITABLE_IMAGE_STRINGS.fr).toSorted();
    expect(frKeys).toEqual(enKeys);

    for (const key of enKeys as readonly (keyof typeof EDITABLE_IMAGE_STRINGS.en)[]) {
      expect(EDITABLE_IMAGE_STRINGS.en[key].length).toBeGreaterThan(0);
      expect(EDITABLE_IMAGE_STRINGS.fr[key].length).toBeGreaterThan(0);
      expect(EDITABLE_IMAGE_STRINGS.fr[key].toLowerCase()).not.toBe(
        EDITABLE_IMAGE_STRINGS.en[key].toLowerCase()
      );
    }
  });
});
