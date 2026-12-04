import { defineSlotRecipe } from '@pandacss/dev';
import type { ReactNode } from 'react';

export type PillNavRailSide = 'left' | 'right';
export type PillNavRailMode = 'compact' | 'expanded';
export type PillNavRailSection = 'top' | 'bottom';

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
  readonly section?: PillNavRailSection;
  readonly separator?: boolean;
}

export interface PillNavRailProps {
  readonly items: readonly PillNavRailItem[];
  readonly side?: PillNavRailSide;
  readonly mode?: PillNavRailMode;
  readonly selectedIndex?: number;
  readonly selectedId?: string;
  readonly defaultIndex?: number;
  readonly onSelect?: (index: number, item: PillNavRailItem) => void;
  readonly home?: ReactNode;
  readonly header?: ReactNode;
  readonly footer?: ReactNode;
  readonly children?: ReactNode;
  readonly ariaLabel?: string;
  readonly locale?: string;
  readonly className?: string;
  readonly dataTestId?: string;
}

export const mediaSurfaceRecipe = defineSlotRecipe({
  className: 'reapti-media-surface',
  slots: ['root', 'image', 'fallback', 'initials'],
  base: {
    root: {
      position: 'relative',
      display: 'grid',
      placeItems: 'center',
      overflow: 'hidden',
      inlineSize: 'full',
      blockSize: 'full',
      bg: 'primaryContainer',
      color: 'onPrimaryContainer',
      '--m3e-shape-container-color': 'var(--theme-primary-container)',
    },
    image: {
      display: 'block',
      inlineSize: 'full',
      blockSize: 'full',
      objectFit: 'cover',
    },
    fallback: {
      position: 'absolute',
      inset: '0',
      inlineSize: 'full',
      blockSize: 'full',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
    },
    initials: {
      fontSize: 'md',
      fontWeight: '700',
      letterSpacing: '0.02em',
      lineHeight: '1',
      userSelect: 'none',
    },
  },
});

export const blackholeRecipe = defineSlotRecipe({
  className: 'reapti-blackhole',
  slots: ['root', 'canvas', 'content'],
  base: {
    root: {
      position: 'relative',
      display: 'block',
      width: 'full',
      height: 'full',
      overflow: 'clip',
      userSelect: 'none',
      bg: 'surfaceContainerLowest',
      color: 'onSurface',
    },
    canvas: {
      position: 'absolute',
      inset: '0',
      width: 'full',
      height: 'full',
      zIndex: 1,
    },
    content: {
      position: 'absolute',
      inset: '0',
      zIndex: 2,
      display: 'grid',
      placeItems: 'center',
      pointerEvents: 'none',
    },
  },
});

export const fancyBorderRecipe = defineSlotRecipe({
  className: 'reapti-fancy-border',
  slots: ['root', 'ring', 'glow'],
  base: {
    root: {
      position: 'relative',
      alignItems: 'center',
      justifyContent: 'center',
      isolation: 'isolate',
      verticalAlign: 'middle',
    },
    ring: {
      position: 'absolute',
      insetBlock: '0',
      insetInline: '0',
      overflow: 'hidden',
      pointerEvents: 'none',
      zIndex: 4,
      padding: 'var(--fancy-border-width, var(--border-focus))',
      WebkitMask:
        'linear-gradient(var(--colors-primary) 0 0) content-box, linear-gradient(var(--colors-primary) 0 0)',
      mask: 'linear-gradient(var(--colors-primary) 0 0) content-box, linear-gradient(var(--colors-primary) 0 0)',
      WebkitMaskComposite: 'xor',
      maskComposite: 'exclude',
    },
    glow: {
      position: 'absolute',
      insetBlock: '-100%',
      insetInline: '-100%',
      backgroundImage:
        'radial-gradient(transparent, transparent, var(--fancy-border-color-1, var(--colors-primary)), var(--fancy-border-color-2, var(--colors-tertiary)), var(--fancy-border-color-3, var(--colors-secondary)), transparent, transparent)',
      animationName: 'fancyBorderShine',
      animationDuration:
        'var(--fancy-border-duration, var(--fancy-border-default-duration))',
      animationIterationCount: 'infinite',
      animationTimingFunction: 'linear',
      willChange: 'transform',
      '@media (prefers-reduced-motion: reduce)': {
        animation: 'none',
        transform: 'none',
      },
    },
  },
  variants: {
    display: {
      inline: { root: { display: 'inline-flex', inlineSize: 'fit-content' } },
      block: { root: { display: 'flex', inlineSize: 'full' } },
    },
    radius: {
      none: { root: { borderRadius: 'none' }, ring: { borderRadius: 'none' } },
      extraSmall: {
        root: { borderRadius: 'extraSmall' },
        ring: { borderRadius: 'extraSmall' },
      },
      small: {
        root: { borderRadius: 'small' },
        ring: { borderRadius: 'small' },
      },
      medium: {
        root: { borderRadius: 'medium' },
        ring: { borderRadius: 'medium' },
      },
      large: {
        root: { borderRadius: 'large' },
        ring: { borderRadius: 'large' },
      },
      extraLarge: {
        root: { borderRadius: 'extraLarge' },
        ring: { borderRadius: 'extraLarge' },
      },
      full: { root: { borderRadius: 'full' }, ring: { borderRadius: 'full' } },
    },
    paused: {
      true: {
        ring: { opacity: 0 },
        glow: { animationPlayState: 'paused' },
      },
      false: {
        ring: { opacity: 1 },
        glow: { animationPlayState: 'running' },
      },
    },
  },
  defaultVariants: {
    display: 'inline',
    radius: 'full',
    paused: false,
  },
});

export const iconRecipe = defineSlotRecipe({
  className: 'reapti-icon',
  slots: ['root'],
  base: {
    root: {
      display: 'inline-grid',
      placeItems: 'center',
      inlineSize: '1em',
      blockSize: '1em',
      lineHeight: '1',
      verticalAlign: 'middle',
      userSelect: 'none',
      overflow: 'hidden',
      fontSize: 'var(--m3e-icon-size, var(--reapti-icon-size))',
    },
  },
});

export const md3UiSlotRecipes = {
  mediaSurface: mediaSurfaceRecipe,
  blackhole: blackholeRecipe,
  fancyBorder: fancyBorderRecipe,
  icon: iconRecipe,
};
