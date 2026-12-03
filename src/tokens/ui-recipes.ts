import { defineSlotRecipe } from '@pandacss/dev';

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
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
    },
    initials: {
      fontSize: 'md',
      fontWeight: '700',
      letterSpacing: '0.02em',
      userSelect: 'none',
    },
  },
});

export const fieldErrorAlertRecipe = defineSlotRecipe({
  className: 'reapti-field-error',
  slots: ['root', 'text'],
  base: {
    root: {
      display: 'flex',
      alignItems: 'center',
      gap: '2',
      paddingBlock: '1',
      paddingInline: '2',
      borderRadius: 'small',
      bg: 'errorContainer',
      color: 'onErrorContainer',
      fontSize: 'md',
    },
    text: {
      minInlineSize: '0',
    },
  },
});

export const md3UiSlotRecipes = {
  mediaSurface: mediaSurfaceRecipe,
  fieldErrorAlert: fieldErrorAlertRecipe,
};
