import { defineSlotRecipe } from '@pandacss/dev';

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
      color: 'onSurface',
      textAlign: 'center',
    },
    label: {
      fontSize: 'md',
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
  cardPlaceholder: cardPlaceholderRecipe,
  collectionHeader: collectionHeaderRecipe,
  gridTrackLayout: gridTrackLayoutRecipe,
};
