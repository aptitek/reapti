import { describe, expect, it } from 'vitest';
import {
  blackholeRecipe,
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

  it('registers blackhole slot recipe with paired MD3 tokens', () => {
    expect(md3UiSlotRecipes.blackhole).toBe(blackholeRecipe);
    expect(blackholeRecipe.slots).toEqual(['root', 'canvas', 'content']);
    expect(blackholeRecipe.base?.root?.color).toBe('onSurface');
  });
});
