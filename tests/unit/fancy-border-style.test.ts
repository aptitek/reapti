import { describe, expect, it } from 'vitest';
import {
  syncFancyBorderHost,
  type FancyBorderHost,
} from '../../src/theme/fancy-border-style.ts';

function createFakeHost() {
  const vars = new Map<string, string>();
  const host: FancyBorderHost = {
    style: {
      setProperty: (name, value) => void vars.set(name, value),
      removeProperty: (name) => {
        const previous = vars.get(name) ?? '';
        vars.delete(name);
        return previous;
      },
    },
  };
  return { host, vars };
}

describe('FancyBorder Style Synchronization', () => {
  it('syncs border width, shineDuration, and 3 semantic color tokens into CSS variables', () => {
    const { host, vars } = createFakeHost();

    syncFancyBorderHost(null, { borderWidth: 3 });
    syncFancyBorderHost({}, { borderWidth: 3 });

    syncFancyBorderHost(host, {
      borderWidth: 3,
      shineDuration: 10,
      colors: ['primaryContainer', 'error', 'secondary'],
    });
    expect(vars.get('--fancy-border-width')).toBe('3px');
    expect(vars.get('--fancy-border-duration')).toBe('10s');
    expect(vars.get('--fancy-border-color-1')).toBe(
      'var(--colors-primary-container)'
    );
    expect(vars.get('--fancy-border-color-2')).toBe('var(--colors-error)');
    expect(vars.get('--fancy-border-color-3')).toBe('var(--colors-secondary)');
  });

  it('expands 1- or 2-color palettes and clears non-positive or empty custom properties', () => {
    const { host, vars } = createFakeHost();

    syncFancyBorderHost(host, {
      borderWidth: 2,
      shineDuration: 8,
      colors: ['warning', 'info'],
    });
    expect(vars.get('--fancy-border-color-1')).toBe('var(--colors-warning)');
    expect(vars.get('--fancy-border-color-2')).toBe('var(--colors-info)');
    expect(vars.get('--fancy-border-color-3')).toBe('var(--colors-warning)');

    syncFancyBorderHost(host, {
      colors: ['tertiary'],
      borderWidth: 0,
      shineDuration: -2,
    });
    expect(vars.get('--fancy-border-color-1')).toBe('var(--colors-tertiary)');
    expect(vars.get('--fancy-border-color-2')).toBe('var(--colors-tertiary)');
    expect(vars.get('--fancy-border-color-3')).toBe('var(--colors-tertiary)');
    expect(vars.has('--fancy-border-width')).toBe(false);
    expect(vars.has('--fancy-border-duration')).toBe(false);

    syncFancyBorderHost(host, { colors: [] });
    expect(vars.has('--fancy-border-color-1')).toBe(false);
    expect(vars.has('--fancy-border-color-2')).toBe(false);
    expect(vars.has('--fancy-border-color-3')).toBe(false);
    expect(vars.has('--fancy-border-width')).toBe(false);
    expect(vars.has('--fancy-border-duration')).toBe(false);

    syncFancyBorderHost({ style: { setProperty: () => {} } }, { colors: [] });
  });
});
