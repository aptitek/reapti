import { describe, expect, it } from 'vitest';
import {
  resolveFlipCardFinish,
  resolveFlipCardRadius,
} from '../../src/theme/flip-card-finish.ts';

describe('resolveFlipCardFinish', () => {
  it('resolves filigree and holo flags for every card finish variant', () => {
    expect(resolveFlipCardFinish()).toEqual({ filigree: false, holo: false });
    expect(resolveFlipCardFinish('clean')).toEqual({
      filigree: false,
      holo: false,
    });
    expect(resolveFlipCardFinish('filigree')).toEqual({
      filigree: true,
      holo: false,
    });
    expect(resolveFlipCardFinish('holo')).toEqual({
      filigree: false,
      holo: true,
    });
    expect(resolveFlipCardFinish('cosmic')).toEqual({
      filigree: true,
      holo: true,
    });
  });

  it('resolves MD3 FancyBorder radius tokens for every FlipCard size', () => {
    expect(resolveFlipCardRadius()).toBe('large');
    expect(resolveFlipCardRadius('nano')).toBe('small');
    expect(resolveFlipCardRadius('medium')).toBe('medium');
    expect(resolveFlipCardRadius('full')).toBe('large');
  });
});
