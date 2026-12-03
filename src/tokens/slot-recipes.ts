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

export const cardPlaceholderRecipe = defineSlotRecipe({
  className: 'reapti-card-placeholder',
  slots: ['root', 'label'],
  base: {
    root: {
      display: 'grid',
      placeItems: 'center',
      minBlockSize: 'xs',
      padding: '4',
      borderRadius: 'large',
      borderWidth: 'thick',
      borderStyle: 'dashed',
      borderColor: 'outlineVariant',
      bg: 'surfaceContainerLow',
      color: 'onSurfaceVariant',
      textAlign: 'center',
    },
    label: {
      fontSize: 'md',
      opacity: 0.85,
    },
  },
  variants: {
    status: {
      idle: { root: { borderColor: 'outlineVariant' } },
      active: { root: { borderColor: 'primary' } },
      valid: { root: { borderColor: 'secondary' } },
      invalid: { root: { borderColor: 'error' } },
    },
  },
  defaultVariants: { status: 'idle' },
});

export const collectionHeaderRecipe = defineSlotRecipe({
  className: 'reapti-collection-header',
  slots: ['root', 'titleGroup', 'title', 'count', 'actions'],
  base: {
    root: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: '3',
      paddingBlock: '2',
      paddingInline: '2',
    },
    titleGroup: {
      display: 'flex',
      alignItems: 'baseline',
      gap: '2',
      minInlineSize: '0',
    },
    title: {
      fontSize: 'lg',
      fontWeight: '600',
      margin: '0',
    },
    count: {
      display: 'inline-grid',
      placeItems: 'center',
      paddingBlock: '0',
      paddingInline: '2',
      borderRadius: 'medium',
      bg: 'tertiaryContainer',
      color: 'onTertiaryContainer',
      fontSize: 'md',
    },
    actions: {
      display: 'inline-grid',
      gridAutoFlow: 'column',
      gap: '2',
    },
  },
});

export const gridTrackLayoutRecipe = defineSlotRecipe({
  className: 'reapti-grid-track',
  slots: ['root', 'viewport', 'tracks', 'empty'],
  base: {
    root: {
      display: 'flex',
      flexDirection: 'column',
      gap: '3',
      bg: 'surfaceContainerLowest',
      color: 'onSurface',
      borderRadius: 'medium',
      padding: '3',
    },
    viewport: {
      overflow: 'auto',
      inlineSize: 'full',
    },
    tracks: {
      display: 'grid',
      gap: '4',
    },
    empty: {
      paddingBlock: '6',
      textAlign: 'center',
    },
  },
  variants: {
    flow: {
      auto: {
        tracks: {
          gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
        },
      },
      horizontal: {
        tracks: {
          gridAutoFlow: 'column',
          gridAutoColumns: 'minmax(220px, 1fr)',
        },
      },
    },
  },
  defaultVariants: { flow: 'auto' },
});

export const md3SlotRecipes = {
  pillNavRail: pillNavRailRecipe,
  cardPlaceholder: cardPlaceholderRecipe,
  collectionHeader: collectionHeaderRecipe,
  gridTrackLayout: gridTrackLayoutRecipe,
};
