import { defineSlotRecipe } from '@pandacss/dev';

export const pillNavRailRecipe = defineSlotRecipe({
  className: 'reapti-pill-nav-rail',
  slots: ['root', 'rail', 'entry', 'pill', 'slotArea', 'divider', 'spacer'],
  base: {
    root: {
      display: 'inline-flex',
      flexDirection: 'column',
      alignItems: 'stretch',
      inlineSize: 'fit-content',
      overflow: 'visible',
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
      flex: '1 1 auto',
      inlineSize: 'full',
      overflow: 'visible',
      gap: '1',
      '--m3e-nav-rail-compact-width': '3.5rem',
      '--m3e-nav-rail-inline-padding': '0px',
      '--m3e-vertical-nav-item-active-indicator-margin': '0px',
      '--m3e-vertical-nav-item-active-indicator-height': '2rem',
      '--m3e-vertical-nav-item-active-indicator-width': '3.5rem',
    },
    entry: {
      position: 'relative',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'flex-start',
      inlineSize: 'full',
      '& m3e-nav-item': {
        position: 'relative',
        zIndex: 2,
      },
      _hover: {
        '& [data-pill="true"]': { opacity: 1, pointerEvents: 'auto' },
      },
      _focusWithin: {
        '& [data-pill="true"]': { opacity: 1, pointerEvents: 'auto' },
      },
    },
    pill: {
      position: 'absolute',
      insetBlockStart: '0',
      display: 'inline-flex',
      alignItems: 'center',
      gap: '2',
      paddingBlock: '1',
      lineHeight: '1.5',
      borderRadius: 'full',
      bg: 'secondaryContainer',
      color: 'onSecondaryContainer',
      boxShadow: 'elevation1',
      whiteSpace: 'nowrap',
      opacity: 0,
      pointerEvents: 'none',
      zIndex: 1,
      '[data-side="left"] &': {
        insetInlineStart: '0',
        paddingInlineStart: '16',
        paddingInlineEnd: '3',
      },
      '[data-side="right"] &': {
        insetInlineEnd: '0',
        paddingInlineEnd: '16',
        paddingInlineStart: '3',
      },
    },
    slotArea: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: '2',
    },
    divider: {
      inlineSize: 'full',
      borderBlockStartWidth: 'thin',
      borderBlockStartColor: 'outlineVariant',
      marginBlock: '1',
    },
    spacer: {
      flex: '1 1 auto',
      minBlockSize: '4',
    },
  },
  variants: {
    side: {
      left: {
        pill: {
          insetInlineStart: '0',
          paddingInlineStart: '16',
          paddingInlineEnd: '3',
        },
      },
      right: {
        pill: {
          insetInlineEnd: '0',
          paddingInlineEnd: '16',
          paddingInlineStart: '3',
        },
      },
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
  pillNavRail: pillNavRailRecipe,
  cardPlaceholder: cardPlaceholderRecipe,
  collectionHeader: collectionHeaderRecipe,
  gridTrackLayout: gridTrackLayoutRecipe,
};
