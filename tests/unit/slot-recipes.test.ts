import { describe, expect, it } from 'vitest';
import { pillNavRailRecipe } from '../../src/tokens/pill-nav-rail-recipe.ts';
import {
  cardPlaceholderRecipe,
  collectionHeaderRecipe,
  gridTrackLayoutRecipe,
  md3SlotRecipes,
} from '../../src/tokens/slot-recipes.ts';

describe('MD3 Panda Slot Recipes', () => {
  it('registers Panda slot recipes with paired MD3 tokens and default variants', () => {
    expect(md3SlotRecipes.cardPlaceholder).toBe(cardPlaceholderRecipe);
    expect(md3SlotRecipes.collectionHeader).toBe(collectionHeaderRecipe);
    expect(md3SlotRecipes.gridTrackLayout).toBe(gridTrackLayoutRecipe);
    expect(pillNavRailRecipe.defaultVariants).toEqual({ side: 'left' });
    expect(cardPlaceholderRecipe.defaultVariants).toEqual({ status: 'idle' });
    expect(cardPlaceholderRecipe.base?.root?.color).toBe('onSurface');
    expect(gridTrackLayoutRecipe.defaultVariants).toEqual({ flow: 'auto' });
  });

  it('defines divider, spacer, pill tokens, and side variants on pillNavRailRecipe', () => {
    const base = pillNavRailRecipe.base;
    const side = pillNavRailRecipe.variants?.side;
    expect(pillNavRailRecipe.slots).toEqual([
      'root',
      'rail',
      'entry',
      'pill',
      'slotArea',
      'divider',
      'spacer',
    ]);
    expect(base?.pill).toMatchObject({
      bg: 'secondaryContainer',
      color: 'onSecondaryContainer',
      boxShadow: 'elevation1',
      transform: 'scaleX(0.72) scaleY(0.92)',
      transition:
        'transform var(--motion-spring-default) var(--motion-expressive-default-spatial), opacity var(--motion-spring-fast) var(--motion-expressive-fast-effects)',
    });
    expect(base?.divider).toMatchObject({
      borderBlockStartColor: 'outlineVariant',
    });
    expect(base?.spacer).toMatchObject({ minBlockSize: '4' });
    expect(side?.left).toEqual({
      pill: {
        insetInlineStart: '0',
        paddingInlineStart: '16',
        paddingInlineEnd: '3',
        transformOrigin: 'left center',
      },
    });
    expect(side?.right).toEqual({
      pill: {
        insetInlineEnd: '0',
        paddingInlineEnd: '16',
        paddingInlineStart: '3',
        transformOrigin: 'right center',
      },
    });
  });
});
