import { describe, expect, it } from 'vitest';
import {
  md3SlotRecipes,
  pillNavRailRecipe,
} from '../../src/tokens/slot-recipes.ts';

describe('MD3 Panda Slot Recipes', () => {
  it('registers pillNavRail slot recipe with paired MD3 surface tokens and default side', () => {
    expect(md3SlotRecipes.pillNavRail).toBe(pillNavRailRecipe);
    expect(pillNavRailRecipe.slots).toEqual([
      'root',
      'rail',
      'entry',
      'pill',
      'slotArea',
    ]);
    expect(pillNavRailRecipe.defaultVariants?.side).toBe('left');
  });
});
