import { describe, expect, it } from 'vitest';
import {
  blackholeRecipe,
  fancyBorderRecipe,
  iconRecipe,
  md3UiSlotRecipes,
  mediaSurfaceRecipe,
} from '../../src/tokens/ui-recipes.ts';

describe('MD3 UI Slot Recipes', () => {
  it('registers mediaSurface slot recipe with paired MD3 tokens', () => {
    expect(md3UiSlotRecipes.mediaSurface).toBe(mediaSurfaceRecipe);
    expect(mediaSurfaceRecipe.slots).toEqual([
      'root',
      'image',
      'fallback',
      'initials',
    ]);
    expect(mediaSurfaceRecipe.base?.root?.color).toBe('onPrimaryContainer');
  });

  it('registers blackhole slot recipe with transparent background and MD3 ink token', () => {
    expect(md3UiSlotRecipes.blackhole).toBe(blackholeRecipe);
    expect(blackholeRecipe.slots).toEqual(['root', 'canvas', 'content']);
    expect(Object.hasOwn(blackholeRecipe.base?.root ?? {}, 'bg')).toBe(false);
    expect(blackholeRecipe.base?.root?.color).toBe('onSurface');
  });

  it('registers fancyBorder and icon slot recipes with MD3 defaults', () => {
    expect(md3UiSlotRecipes.fancyBorder).toBe(fancyBorderRecipe);
    expect(fancyBorderRecipe.slots).toEqual(['root', 'ring', 'glow']);
    expect(fancyBorderRecipe.defaultVariants).toEqual({
      display: 'inline',
      radius: 'full',
      paused: false,
    });
    expect(md3UiSlotRecipes.icon).toBe(iconRecipe);
    expect(iconRecipe.slots).toEqual(['root']);
  });
});
