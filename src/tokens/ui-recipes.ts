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

export const md3UiSlotRecipes = {
  mediaSurface: mediaSurfaceRecipe,
  blackhole: blackholeRecipe,
};
