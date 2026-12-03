import { defineSlotRecipe } from '@pandacss/dev';
import type { ReactNode } from 'react';

export type PillNavRailSide = 'left' | 'right';
export type PillNavRailMode = 'compact' | 'expanded';

export interface PillNavRailItem {
  readonly id: string;
  readonly label: ReactNode;
  readonly icon?: string;
  readonly selectedIcon?: string;
  readonly ariaLabel?: string;
  readonly badge?: string | number;
  readonly disabled?: boolean;
  readonly href?: string;
  readonly target?: string;
}

export const pillNavRailRecipe = defineSlotRecipe({
  className: 'reapti-pill-nav-rail',
  slots: ['root', 'rail', 'entry', 'pill', 'slotArea'],
  base: {
    root: {
      display: 'inline-flex',
      flexDirection: 'column',
      alignItems: 'center',
      bg: 'surfaceContainer',
      color: 'onSurface',
      borderRadius: 'large',
      paddingBlock: '3',
      paddingInline: '2',
      gap: '2',
    },
    rail: {
      display: 'flex',
      flexDirection: 'column',
      gap: '1',
    },
    entry: {
      position: 'relative',
      display: 'inline-flex',
      alignItems: 'center',
      _hover: {
        '& [data-pill="true"]': { opacity: 1, pointerEvents: 'auto' },
      },
      _focusWithin: {
        '& [data-pill="true"]': { opacity: 1, pointerEvents: 'auto' },
      },
    },
    pill: {
      position: 'absolute',
      insetBlockStart: '50%',
      transform: 'translateY(-50%)',
      display: 'flex',
      alignItems: 'center',
      gap: '1',
      paddingBlock: '1',
      paddingInline: '3',
      borderRadius: 'full',
      bg: 'secondaryContainer',
      color: 'onSecondaryContainer',
      boxShadow: 'elevation2',
      whiteSpace: 'nowrap',
      opacity: 0,
      pointerEvents: 'none',
      zIndex: 10,
    },
    slotArea: {
      display: 'flex',
      justifyContent: 'center',
    },
  },
  variants: {
    side: {
      left: { pill: { insetInlineStart: '100%', marginInlineStart: '2' } },
      right: { pill: { insetInlineEnd: '100%', marginInlineEnd: '2' } },
    },
  },
  defaultVariants: {
    side: 'left',
  },
});

export const md3SlotRecipes = {
  pillNavRail: pillNavRailRecipe,
};
