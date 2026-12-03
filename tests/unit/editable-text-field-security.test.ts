import { describe, expect, it } from 'vitest';
import {
  editableTextFieldSecurity,
  type EditableAffixConfig,
  type EditableValidationConfig,
} from '../../src/theme/editable-text-field-security.ts';

const PLAIN: EditableAffixConfig = { prefix: '', separator: '', suffix: '' };
const EMAIL_AFFIX: EditableAffixConfig = {
  prefix: '',
  separator: '@',
  suffix: 'aptispace.fr',
};
const URL_AFFIX: EditableAffixConfig = {
  prefix: 'https://aptispace.fr/',
  separator: '',
  suffix: '',
};
const BASE_CFG: EditableValidationConfig = {
  mode: 'text',
  required: false,
  minLength: 0,
  maxLength: 0,
};

describe('editableTextFieldSecurity', () => {
  it('strips ASCII control, DEL, zero-width, and BiDi override characters', () => {
    expect(
      editableTextFieldSecurity.stripUnsafeChars('hello\u0000\u001Fworld')
    ).toBe('helloworld');
    expect(editableTextFieldSecurity.stripUnsafeChars('abc\u007Fdef')).toBe(
      'abcdef'
    );
    expect(
      editableTextFieldSecurity.stripUnsafeChars(
        'a\u200Bb\u200Fc\u202Ad\u202Ee\u2066f\u2069g\uFEFFh'
      )
    ).toBe('abcdefgh');
    expect(editableTextFieldSecurity.stripUnsafeChars('clean-text 42')).toBe(
      'clean-text 42'
    );
  });

  it('sanitizes inputs and detects separator injection vs unsafe chars', () => {
    expect(
      editableTextFieldSecurity.sanitizeEditableInput('alice', EMAIL_AFFIX)
    ).toStrictEqual({ value: 'alice', tampered: false, reason: null });

    expect(
      editableTextFieldSecurity.sanitizeEditableInput(
        'alice@evil.com',
        EMAIL_AFFIX
      )
    ).toStrictEqual({
      value: 'aliceevil.com',
      tampered: true,
      reason: 'separatorInjection',
    });

    expect(
      editableTextFieldSecurity.sanitizeEditableInput(
        'alice\u202E',
        EMAIL_AFFIX
      )
    ).toStrictEqual({
      value: 'alice',
      tampered: true,
      reason: 'unsafeChars',
    });

    expect(
      editableTextFieldSecurity.sanitizeEditableInput('plain@ok', PLAIN)
    ).toStrictEqual({
      value: 'plain@ok',
      tampered: false,
      reason: null,
    });
  });

  it('composes, verifies integrity, and extracts editable segments safely', () => {
    expect(
      editableTextFieldSecurity.composeFullValue('alice', EMAIL_AFFIX)
    ).toBe('alice@aptispace.fr');
    expect(
      editableTextFieldSecurity.verifyComposedIntegrity(
        'alice',
        'alice@aptispace.fr',
        EMAIL_AFFIX
      )
    ).toBe(true);
    expect(
      editableTextFieldSecurity.verifyComposedIntegrity(
        'alice',
        'alice@evil.com',
        EMAIL_AFFIX
      )
    ).toBe(false);
    expect(
      editableTextFieldSecurity.verifyComposedIntegrity(
        'a@b',
        'a@b@aptispace.fr',
        EMAIL_AFFIX
      )
    ).toBe(false);
    expect(
      editableTextFieldSecurity.verifyComposedIntegrity('hello', 'hello', PLAIN)
    ).toBe(true);
    expect(
      editableTextFieldSecurity.verifyComposedIntegrity('x', 'a@x@b', {
        prefix: 'a@',
        suffix: 'b',
        separator: '@',
      })
    ).toBe(true);
    expect(
      editableTextFieldSecurity.verifyComposedIntegrity('x', 'x@a@b', {
        prefix: '',
        suffix: 'a@b',
        separator: '@',
      })
    ).toBe(true);
    expect(editableTextFieldSecurity.isValidEmail('alice@ok.bad_lbl.fr')).toBe(
      false
    );
    expect(
      editableTextFieldSecurity.validateEditableValue('ok-Bad', URL_AFFIX, {
        ...BASE_CFG,
        mode: 'slug',
      })
    ).toStrictEqual({
      valid: false,
      errorKey: 'editableFieldErrFormat',
      customError: null,
    });
    expect(
      editableTextFieldSecurity.validateEditableValue('abc', PLAIN, {
        ...BASE_CFG,
        minLength: 3,
        maxLength: 3,
      })
    ).toStrictEqual({ valid: true, errorKey: null, customError: null });
    expect(
      editableTextFieldSecurity.validateEditableValue('', PLAIN, {
        ...BASE_CFG,
        minLength: 3,
        pattern: /^[A-Z]+$/,
      })
    ).toStrictEqual({ valid: true, errorKey: null, customError: null });

    expect(
      editableTextFieldSecurity.extractEditableSegment(
        'alice@aptispace.fr',
        EMAIL_AFFIX
      )
    ).toBe('alice');
    expect(
      editableTextFieldSecurity.extractEditableSegment('alice', EMAIL_AFFIX)
    ).toBe('alice');
    expect(
      editableTextFieldSecurity.extractEditableSegment(
        'https://aptispace.fr/cours-1',
        URL_AFFIX
      )
    ).toBe('cours-1');
    expect(
      editableTextFieldSecurity.extractEditableSegment('cours-1', URL_AFFIX)
    ).toBe('cours-1');
  });

  it('validates email addresses strictly without false positives', () => {
    expect(
      editableTextFieldSecurity.isValidEmail('alice.martin@aptispace.fr')
    ).toBe(true);
    expect(editableTextFieldSecurity.isValidEmail('bad')).toBe(false);
    expect(editableTextFieldSecurity.isValidEmail('a@b@c.fr')).toBe(false);
    expect(editableTextFieldSecurity.isValidEmail('a@b.fr@c.fr')).toBe(false);
    expect(editableTextFieldSecurity.isValidEmail('.alice@aptispace.fr')).toBe(
      false
    );
    expect(editableTextFieldSecurity.isValidEmail('alice.@aptispace.fr')).toBe(
      false
    );
    expect(editableTextFieldSecurity.isValidEmail('a..b@aptispace.fr')).toBe(
      false
    );
    expect(editableTextFieldSecurity.isValidEmail('alice@localhost')).toBe(
      false
    );
    expect(editableTextFieldSecurity.isValidEmail('@aptispace.fr')).toBe(false);
  });

  it('validates tamper, required, length, modes, pattern, and custom validators', () => {
    expect(
      editableTextFieldSecurity.validateEditableValue(
        'a@evil.com',
        EMAIL_AFFIX,
        {
          ...BASE_CFG,
          mode: 'email',
        }
      )
    ).toStrictEqual({
      valid: false,
      errorKey: 'editableFieldErrTamper',
      customError: null,
    });

    expect(
      editableTextFieldSecurity.validateEditableValue('   ', PLAIN, {
        ...BASE_CFG,
        required: true,
      })
    ).toStrictEqual({
      valid: false,
      errorKey: 'editableFieldErrRequired',
      customError: null,
    });

    expect(
      editableTextFieldSecurity.validateEditableValue('', PLAIN, BASE_CFG)
    ).toStrictEqual({ valid: true, errorKey: null, customError: null });

    expect(
      editableTextFieldSecurity.validateEditableValue('ab', PLAIN, {
        ...BASE_CFG,
        minLength: 3,
      })
    ).toStrictEqual({
      valid: false,
      errorKey: 'editableFieldErrMinLength',
      customError: null,
    });

    expect(
      editableTextFieldSecurity.validateEditableValue('abcd', PLAIN, {
        ...BASE_CFG,
        maxLength: 3,
      })
    ).toStrictEqual({
      valid: false,
      errorKey: 'editableFieldErrMaxLength',
      customError: null,
    });

    expect(
      editableTextFieldSecurity.validateEditableValue('alice.m', EMAIL_AFFIX, {
        ...BASE_CFG,
        mode: 'email',
      })
    ).toStrictEqual({ valid: true, errorKey: null, customError: null });

    expect(
      editableTextFieldSecurity.validateEditableValue(
        'bad..user',
        EMAIL_AFFIX,
        {
          ...BASE_CFG,
          mode: 'email',
        }
      )
    ).toStrictEqual({
      valid: false,
      errorKey: 'editableFieldErrEmail',
      customError: null,
    });

    expect(
      editableTextFieldSecurity.validateEditableValue('react-101', URL_AFFIX, {
        ...BASE_CFG,
        mode: 'slug',
      })
    ).toStrictEqual({ valid: true, errorKey: null, customError: null });

    expect(
      editableTextFieldSecurity.validateEditableValue('Bad Slug!', URL_AFFIX, {
        ...BASE_CFG,
        mode: 'slug',
      })
    ).toStrictEqual({
      valid: false,
      errorKey: 'editableFieldErrFormat',
      customError: null,
    });

    expect(
      editableTextFieldSecurity.validateEditableValue('2026', PLAIN, {
        ...BASE_CFG,
        mode: 'numeric',
      })
    ).toStrictEqual({ valid: true, errorKey: null, customError: null });

    expect(
      editableTextFieldSecurity.validateEditableValue('20a6', PLAIN, {
        ...BASE_CFG,
        mode: 'numeric',
      })
    ).toStrictEqual({
      valid: false,
      errorKey: 'editableFieldErrFormat',
      customError: null,
    });

    expect(
      editableTextFieldSecurity.validateEditableValue('abc', PLAIN, {
        ...BASE_CFG,
        pattern: /^[A-Z]+$/,
      })
    ).toStrictEqual({
      valid: false,
      errorKey: 'editableFieldErrFormat',
      customError: null,
    });

    expect(
      editableTextFieldSecurity.validateEditableValue('ABC', PLAIN, {
        ...BASE_CFG,
        pattern: /^[A-Z]+$/,
        validate: (e) => (e === 'ABC' ? 'Reserved code' : null),
      })
    ).toStrictEqual({
      valid: false,
      errorKey: null,
      customError: 'Reserved code',
    });

    expect(
      editableTextFieldSecurity.validateEditableValue('XYZ', PLAIN, {
        ...BASE_CFG,
        pattern: /^[A-Z]+$/,
        validate: () => null,
      })
    ).toStrictEqual({ valid: true, errorKey: null, customError: null });

    expect(
      editableTextFieldSecurity.validateEditableValue('', PLAIN, {
        ...BASE_CFG,
        validate: () => 'Should not run on empty',
      })
    ).toStrictEqual({ valid: true, errorKey: null, customError: null });
  });
});
