import { defineConfig } from '@pandacss/dev';
import {
  md3Breakpoints,
  md3Recipes,
  md3SemanticTokens,
  md3Tokens,
} from './src/tokens/md3.ts';
import { pillNavRailRecipe } from './src/tokens/pill-nav-rail-recipe.ts';
import { md3SlotRecipes } from './src/tokens/slot-recipes.ts';
import { md3UiSlotRecipes } from './src/tokens/ui-recipes.ts';

export default defineConfig({
  presets: ['@pandacss/preset-base'],
  preflight: true,
  strictTokens: true,
  include: ['./src/**/*.{js,jsx,ts,tsx}'],
  exclude: [],
  conditions: {
    extend: {
      light: '[data-color-mode=light] &, [data-mode=light] &, .light &',
      dark: '[data-color-mode=dark] &, [data-mode=dark] &, .dark &',
    },
  },
  theme: {
    breakpoints: md3Breakpoints,
    tokens: md3Tokens,
    semanticTokens: md3SemanticTokens,
    keyframes: {
      fancyBorderShine: {
        '0%': { transform: 'translate3d(-25%, -25%, 0)' },
        '50%': { transform: 'translate3d(25%, 25%, 0)' },
        '100%': { transform: 'translate3d(-25%, -25%, 0)' },
      },
    },
    recipes: md3Recipes,
    slotRecipes: {
      pillNavRail: pillNavRailRecipe,
      ...md3SlotRecipes,
      ...md3UiSlotRecipes,
    },
  },
  outdir: 'styled-system',
  jsxFramework: 'react',
  jsxFactory: 'panda',
  jsxStyleProps: 'minimal',
});
