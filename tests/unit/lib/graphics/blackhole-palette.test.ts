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
    expect(blackholePalette.hexWithAlpha('#ffffff', 0.5, 2)).toBe(
      'rgba(255, 255, 255, 0.5)'
    );
    expect(blackholePalette.hexWithAlpha('#112233', 0.5, -1)).toBe(
      'rgba(0, 0, 0, 0.5)'
    );
    expect(blackholePalette.hexWithAlpha('invalid', 0.8)).toBe(
      'rgba(0, 43, 54, 0.8)'
    );
  });

  it('resolves default and CSS variable overridden palettes', () => {
    expect(blackholePalette.resolveBlackholePalette()).toBe(
      DEFAULT_BLACKHOLE_PALETTE
    );
    expect(DEFAULT_BLACKHOLE_PALETTE.coreShadow).toBe('rgba(0, 0, 0, 1)');
    expect(DEFAULT_BLACKHOLE_PALETTE.voidSurface).toBe('#002b36');

    const vars: Record<string, string> = {
      '--theme-primary': ' #10aa20 ',
      '--theme-secondary': ' #ff2a85 ',
      '--theme-scrim': ' #050a0f ',
    };
    const resolved = blackholePalette.resolveBlackholePalette(
      (name) => vars[name] ?? '   '
    );
    expect(resolved.accents[0]).toBe('#10aa20');
    expect(resolved.accents[1]).toBe(DEFAULT_BLACKHOLE_PALETTE.accents[1]);
    expect(resolved.accents[2]).toBe(DEFAULT_BLACKHOLE_PALETTE.accents[2]);
    expect(resolved.accents[3]).toBe('#ff2a85');
    expect(resolved.accents[4]).toBe(DEFAULT_BLACKHOLE_PALETTE.accents[4]);
    expect(resolved.voidSurface).toBe('#050a0f');

    const fallbackVoid = blackholePalette.resolveBlackholePalette(() => '   ');
    expect(fallbackVoid.voidSurface).toBe(
      DEFAULT_BLACKHOLE_PALETTE.voidSurface
    );
  });
});
