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
      transition:
        'inline-size var(--motion-spring-slow) var(--motion-expressive-slow-spatial), padding var(--motion-spring-default) var(--motion-expressive-default-spatial)',
      '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
    },
    rail: {
      display: 'flex',
      flexDirection: 'column',
      flex: '1 1 auto',
      inlineSize: 'full',
      overflow: 'visible',
      gap: '1',
      transition:
        'inline-size var(--motion-spring-slow) var(--motion-expressive-slow-spatial)',
      '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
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
      '& m3e-nav-item': { position: 'relative', zIndex: 2 },
      _hover: {
        '& [data-pill="true"]': {
          opacity: 1,
          transform: 'scaleX(1) scaleY(1)',
          pointerEvents: 'auto',
        },
      },
      _focusWithin: {
        '& [data-pill="true"]': {
          opacity: 1,
          transform: 'scaleX(1) scaleY(1)',
          pointerEvents: 'auto',
        },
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
      transform: 'scaleX(0.72) scaleY(0.92)',
      transition:
        'transform var(--motion-spring-default) var(--motion-expressive-default-spatial), opacity var(--motion-spring-fast) var(--motion-expressive-fast-effects)',
      willChange: 'transform, opacity',
      '@media (prefers-reduced-motion: reduce)': {
        transition: 'none',
        transform: 'none',
      },
      pointerEvents: 'none',
      zIndex: 1,
      '[data-side="left"] &': {
        insetInlineStart: '0',
        paddingInlineStart: '16',
        paddingInlineEnd: '3',
        transformOrigin: 'left center',
      },
      '[data-side="right"] &': {
        insetInlineEnd: '0',
        paddingInlineEnd: '16',
        paddingInlineStart: '3',
        transformOrigin: 'right center',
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
          transformOrigin: 'left center',
        },
      },
      right: {
        pill: {
          insetInlineEnd: '0',
          paddingInlineEnd: '16',
          paddingInlineStart: '3',
          transformOrigin: 'right center',
        },
      },
    },
  },
  defaultVariants: {
    side: 'left',
  },
});
