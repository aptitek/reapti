import { describe, expect, it } from 'vitest';
import {
  AVATAR_STRINGS,
  type AvatarStringKey,
  resolveAvatarString,
} from '../../src/i18n/avatar-strings.ts';

describe('Avatar i18n Strings', () => {
  it('resolves all English and French avatar keys with distinct translations', () => {
    const keys = Object.keys(AVATAR_STRINGS.en) as AvatarStringKey[];
    expect(keys).toHaveLength(6);

    for (const key of keys) {
      const en = resolveAvatarString('en', key);
      const fr = resolveAvatarString('fr', key);
      expect(en).toBe(AVATAR_STRINGS.en[key]);
      expect(fr).toBe(AVATAR_STRINGS.fr[key]);
      expect(resolveAvatarString(undefined, key)).toBe(en);
      expect(resolveAvatarString('de', key)).toBe(en);
      expect(en).not.toBe(fr);
    }
  });
});
