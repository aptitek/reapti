import { describe, expect, it } from 'vitest';
import {
  cardPlaceholderRecipe,
  collectionHeaderRecipe,
  gridTrackLayoutRecipe,
  md3SlotRecipes,
  pillNavRailRecipe,
} from '../../src/tokens/slot-recipes.ts';

describe('MD3 Panda Slot Recipes', () => {
  it('registers Panda slot recipes with paired MD3 tokens and default variants', () => {
    expect(md3SlotRecipes.pillNavRail).toBe(pillNavRailRecipe);
    expect(md3SlotRecipes.cardPlaceholder).toBe(cardPlaceholderRecipe);
    expect(md3SlotRecipes.collectionHeader).toBe(collectionHeaderRecipe);
    expect(md3SlotRecipes.gridTrackLayout).toBe(gridTrackLayoutRecipe);
    expect(pillNavRailRecipe.defaultVariants?.side).toBe('left');
    expect(cardPlaceholderRecipe.defaultVariants?.status).toBe('idle');
    expect(cardPlaceholderRecipe.base?.root?.color).toBe('onSurface');
    expect(gridTrackLayoutRecipe.defaultVariants?.flow).toBe('auto');
  });
});
