import { describe, expect, it } from 'vitest';
import { pillNavRailRecipe } from '../../src/tokens/pill-nav-rail-recipe.ts';

describe('PillNavRail M3E Unfolding Slot Recipe', () => {
  it('uses M3E spatial spring tokens for rail unfolding and effects spring tokens for pill opacity', () => {
    expect(pillNavRailRecipe.base).toMatchObject({
      root: {
        transition:
          'inline-size var(--motion-spring-slow) var(--motion-expressive-slow-spatial), padding var(--motion-spring-default) var(--motion-expressive-default-spatial)',
      },
      rail: {
        transition:
          'inline-size var(--motion-spring-slow) var(--motion-expressive-slow-spatial)',
      },
      pill: {
        transform: 'scaleX(0.72) scaleY(0.92)',
        transition:
          'transform var(--motion-spring-default) var(--motion-expressive-default-spatial), opacity var(--motion-spring-fast) var(--motion-expressive-fast-effects)',
      },
    });
  });
});
