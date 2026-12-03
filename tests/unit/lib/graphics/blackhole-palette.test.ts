import { describe, expect, it } from 'vitest';
import {
  DEFAULT_BLACKHOLE_PALETTE,
  blackholePalette,
} from '../../../../src/lib/graphics/blackhole-palette.ts';

describe('blackholePalette', () => {
  it('converts hex colors to rgba strings with optional channel scaling', () => {
    expect(blackholePalette.hexWithAlpha('#002b36', 0.5)).toBe(
      'rgba(0, 43, 54, 0.5)'
    );
    expect(blackholePalette.hexWithAlpha('#112233', 0.5)).toBe(
      'rgba(17, 34, 51, 0.5)'
    );
    expect(blackholePalette.hexWithAlpha('112233', 0.5)).toBe(
      'rgba(17, 34, 51, 0.5)'
    );
    expect(blackholePalette.hexWithAlpha('#002b36', 1, 0)).toBe(
      'rgba(0, 0, 0, 1)'
    );
    expect(blackholePalette.hexWithAlpha('invalid', 0.8)).toBe(
      'rgba(0, 43, 54, 0.8)'
    );
  });

  it('resolves default and CSS variable overridden palettes', () => {
    expect(blackholePalette.resolveBlackholePalette()).toBe(
      DEFAULT_BLACKHOLE_PALETTE
    );
    const resolved = blackholePalette.resolveBlackholePalette((name) =>
      name === '--theme-secondary' ? ' #ff2a85 ' : ''
    );
    expect(resolved.accents[3]).toBe('#ff2a85');
    expect(resolved.accents[0]).toBe(DEFAULT_BLACKHOLE_PALETTE.accents[0]);
  });
});
