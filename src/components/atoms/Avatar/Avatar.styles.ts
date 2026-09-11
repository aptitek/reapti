import type { ComponentType } from 'react';
import { styled, alpha } from '@mui/material/styles';
import Box, { type BoxProps } from '@mui/material/Box';
import type { AvatarShape } from './Avatar.types.js';
import {
  resolveShapeStyle,
  SHAPE_SCALE_RADIUS_MAP,
  EXPRESSIVE_SHAPE_CATALOG,
  M3_EXPRESSIVE_CATALOG,
  ALL_EXPRESSIVE_SHAPES,
  ALL_35_M3_SHAPES,
} from '../../../tokens/shapes.js';

export {
  EXPRESSIVE_SHAPE_CATALOG,
  M3_EXPRESSIVE_CATALOG,
  ALL_EXPRESSIVE_SHAPES,
  ALL_35_M3_SHAPES,
  SHAPE_SCALE_RADIUS_MAP,
};

export function resolveAvatarShapeRadius(
  shape?: AvatarShape,
  customRadius?: number | string,
): string {
  const resolved = resolveShapeStyle(shape, customRadius);
  return resolved.borderRadius;
}

interface AvatarDimensionParams {
  isBiometric: boolean;
  isLandscape: boolean;
  customHeight?: number | string | undefined;
  customWidth?: number | string | undefined;
  customRatio?: string | undefined;
}

export function resolveAvatarDimensions({
  isBiometric,
  isLandscape,
  customHeight,
  customWidth,
  customRatio,
}: AvatarDimensionParams): {
  height?: number | string | undefined;
  width?: number | string | undefined;
  aspectRatio?: string | undefined;
} {
  if (customHeight !== undefined || customWidth !== undefined || customRatio !== undefined) {
    return {
      height: customHeight,
      width: customWidth,
      aspectRatio: customRatio,
    };
  }

  if (isLandscape) {
    return {
      height: '3.5rem',
      width: 'auto',
      aspectRatio: '16 / 9',
    };
  }

  if (isBiometric) {
    return {
      height: '4rem',
      width: '3rem',
      aspectRatio: '3 / 4',
    };
  }

  return {
    height: '2.5rem',
    width: '2.5rem',
    aspectRatio: '1 / 1',
  };
}

export interface AvatarRootProps extends BoxProps {
  isPortrait?: boolean | undefined;
  customHeight?: number | string | undefined;
  customWidth?: number | string | undefined;
  customRatio?: string | undefined;
  customRadius?: number | string | undefined;
  customBorder?: string | undefined;
  shapePreset?: AvatarShape | undefined;
  customObjectFit?: 'contain' | 'cover' | 'fill' | 'none' | 'scale-down' | undefined;
}

export const AvatarRoot: ComponentType<AvatarRootProps> = styled(Box, {
  shouldForwardProp: (prop) =>
    prop !== 'isPortrait' &&
    prop !== 'customHeight' &&
    prop !== 'customWidth' &&
    prop !== 'customRatio' &&
    prop !== 'customRadius' &&
    prop !== 'customBorder' &&
    prop !== 'shapePreset' &&
    prop !== 'customObjectFit',
})<{
  isPortrait?: boolean | undefined;
  customHeight?: number | string | undefined;
  customWidth?: number | string | undefined;
  customRatio?: string | undefined;
  customRadius?: number | string | undefined;
  customBorder?: string | undefined;
  shapePreset?: AvatarShape | undefined;
  customObjectFit?: 'contain' | 'cover' | 'fill' | 'none' | 'scale-down' | undefined;
}>(({
  theme,
  isPortrait = true,
  customHeight,
  customWidth,
  customRatio,
  customRadius,
  customBorder,
  shapePreset,
  customObjectFit,
}) => {
  const shapeStyle = resolveShapeStyle(shapePreset, customRadius);
  const isLandscape = shapePreset === 'landscape';
  const isBiometric = shapePreset === 'biometric' || (isPortrait && shapePreset === undefined);

  const resolvedFit = customObjectFit ?? (isLandscape ? 'contain' : 'cover');
  const isContain = resolvedFit === 'contain';
  const dimensions = resolveAvatarDimensions({
    isBiometric,
    isLandscape,
    customHeight,
    customWidth,
    customRatio,
  });

  return {
    position: 'relative',
    height: dimensions.height,
    width: dimensions.width,
    aspectRatio: dimensions.aspectRatio,
    borderRadius: shapeStyle.borderRadius,
    clipPath: shapeStyle.clipPath,
    WebkitClipPath: shapeStyle.clipPath,
    overflow: 'hidden',
    border: customBorder ?? 'none',
    flexShrink: 0,
    backgroundColor: theme.palette.grey[100],
    ...theme.applyStyles('dark', {
      backgroundColor: theme.palette.background.paper,
    }),
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    boxSizing: 'border-box',
    padding: isContain ? theme.spacing(0.75, 1.5) : 0,
    '& img': {
      maxWidth: '100%',
      maxHeight: '100%',
      width: isContain ? 'auto' : '100%',
      height: isContain ? 'auto' : '100%',
      objectFit: resolvedFit,
      display: 'block',
    },
  };
});

export const BiometricReticle: ComponentType<BoxProps> = styled(Box)(({ theme }) => ({
  position: 'absolute',
  inset: '2px',
  pointerEvents: 'none',
  border: `1px solid ${alpha(theme.palette.primary.main, 0.2)}`,
  borderRadius: 'inherit',
}));

export const FallbackAvatarHolder: ComponentType<BoxProps> = styled(Box)(({ theme }) => ({
  width: '100%',
  height: '100%',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  color: theme.palette.text.secondary,
  fontSize: '1.25rem',
  fontWeight: 600,
  textTransform: 'uppercase',
  userSelect: 'none',
  '& svg': {
    width: '56%',
    height: '56%',
    maxWidth: '3.5rem',
    maxHeight: '3.5rem',
    fill: 'currentColor',
  },
}));
