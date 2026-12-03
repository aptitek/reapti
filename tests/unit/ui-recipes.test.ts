import { describe, expect, it } from 'vitest';
import {
  fieldErrorAlertRecipe,
  md3UiSlotRecipes,
  mediaSurfaceRecipe,
} from '../../src/tokens/ui-recipes.ts';

describe('MD3 UI Slot Recipes', () => {
  it('registers mediaSurface and fieldErrorAlert slot recipes with paired MD3 tokens', () => {
    expect(md3UiSlotRecipes.mediaSurface).toBe(mediaSurfaceRecipe);
    expect(md3UiSlotRecipes.fieldErrorAlert).toBe(fieldErrorAlertRecipe);
    expect(mediaSurfaceRecipe.slots).toEqual([
      'root',
      'image',
      'fallback',
      'initials',
    ]);
    expect(fieldErrorAlertRecipe.slots).toEqual(['root', 'text']);
    expect(mediaSurfaceRecipe.base?.root?.color).toBe('onPrimaryContainer');
  });
});
