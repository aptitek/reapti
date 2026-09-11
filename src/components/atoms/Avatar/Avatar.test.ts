import { describe, it, expect } from 'vitest';
import Avatar, { isUnnamedUser, getAvatarInitials, resolveAvatarShape } from './Avatar.js';
import { ISO_19794_5_CONSTANTS } from './Avatar.types.js';
import { resolveAvatarShapeRadius } from './Avatar.styles.js';
import { ALL_35_M3_SHAPES, getRoleAvatarShape } from '../../../tokens/shapes.js';

describe('Avatar Component & MD3 Shape Scale', () => {
  it('exports Avatar component properly', () => {
    expect(Avatar).toBeDefined();
    expect(typeof Avatar).toBe('object');
    expect(Avatar.displayName).toBe('Avatar');
  });

  it('exports ISO 19794-5 constants', () => {
    expect(ISO_19794_5_CONSTANTS.photoWidthMm).toBe(35);
    expect(ISO_19794_5_CONSTANTS.photoHeightMm).toBe(45);
    expect(ISO_19794_5_CONSTANTS.aspectRatio).toBeCloseTo(0.7778, 3);
  });

  it('resolves standard MD3 shape scale tokens', () => {
    expect(resolveAvatarShapeRadius('none')).toBe('0px');
    expect(resolveAvatarShapeRadius('square')).toBe('0px');
    expect(resolveAvatarShapeRadius('extra-small')).toBe('4px');
    expect(resolveAvatarShapeRadius('small')).toBe('8px');
    expect(resolveAvatarShapeRadius('medium')).toBe('12px');
    expect(resolveAvatarShapeRadius('rounded')).toBe('12px');
    expect(resolveAvatarShapeRadius('large')).toBe('16px');
    expect(resolveAvatarShapeRadius('extra-large')).toBe('28px');
    expect(resolveAvatarShapeRadius('full')).toBe('9999px');
    expect(resolveAvatarShapeRadius('circular')).toBe('50%');
    expect(resolveAvatarShapeRadius('biometric')).toBe('10px');
  });

  it('supports custom string or numeric radius', () => {
    expect(resolveAvatarShapeRadius(undefined, 18)).toBe('18px');
    expect(resolveAvatarShapeRadius(undefined, '20px 4px')).toBe('20px 4px');
    expect(resolveAvatarShapeRadius(24)).toBe('24px');
  });

  it('supports all 35 MD3 expressive shapes from catalog', () => {
    expect(ALL_35_M3_SHAPES.length).toBe(35);
    for (const shape of ALL_35_M3_SHAPES) {
      expect(resolveAvatarShapeRadius(shape)).toBeDefined();
    }
  });

  it('identifies unnamed users and pending accounts', () => {
    expect(isUnnamedUser(undefined)).toBe(true);
    expect(isUnnamedUser('')).toBe(true);
    expect(isUnnamedUser('   ')).toBe(true);
    expect(isUnnamedUser('New Student (Pending Onboarding)')).toBe(true);
    expect(isUnnamedUser('student')).toBe(true);
    expect(isUnnamedUser('Arthur Dent')).toBe(false);
  });

  it('resolves role-based avatar shapes correctly', () => {
    expect(getRoleAvatarShape('student')).toBe('pill');
    expect(getRoleAvatarShape('instructor')).toBe('ghost-ish');
    expect(getRoleAvatarShape('admin')).toBe('9-sided-cookie');
    expect(getRoleAvatarShape(undefined)).toBe('pill');
  });

  it('extracts uppercase initials properly', () => {
    expect(getAvatarInitials('Arthur Dent')).toBe('AD');
    expect(getAvatarInitials('Ford Prefect')).toBe('FP');
    expect(getAvatarInitials('Zaphod')).toBe('ZA');
    expect(getAvatarInitials('student')).toBeNull();
    expect(getAvatarInitials(undefined, 'Arthur Dent')).toBe('AD');
  });

  it('resolves avatar shape from prop and role', () => {
    expect(resolveAvatarShape('sunny', 'student')).toBe('sunny');
    expect(resolveAvatarShape(undefined, 'student')).toBe('pill');
    expect(resolveAvatarShape(undefined, null)).toBe('circular');
  });
});
