import type { ReactNode } from 'react';
import type { ExpressiveShapeName } from '../../../tokens/shapes.js';

export const ISO_19794_5_CONSTANTS = {
  standard: 'ISO/IEC 19794-5:2011',
  photoWidthMm: 35,
  photoHeightMm: 45,
  aspectRatio: 35 / 45, // 0.7778 (7:9 portrait format)
  faceHeightMinRatio: 0.7, // 70% of frame height (chin to crown)
  faceHeightMaxRatio: 0.8, // 80% of frame height
} as const;

export type M3ScaleShape =
  | 'none'
  | 'extra-small'
  | 'extra-small-top'
  | 'small'
  | 'medium'
  | 'large'
  | 'large-end'
  | 'large-top'
  | 'large-start'
  | 'extra-large'
  | 'extra-large-top'
  | 'full'
  | 'cut'
  | 'asymmetric'
  | 'circular'
  | 'rounded'
  | 'square'
  | 'biometric'
  | 'landscape';

export type AvatarShape = M3ScaleShape | ExpressiveShapeName | (string & {}) | number;

export interface AvatarProps {
  src?: string | undefined;
  alt?: string | undefined;
  name?: string | undefined;
  role?: string | null | undefined;
  isPortrait?: boolean | undefined;
  showReticle?: boolean | undefined;
  shape?: AvatarShape | undefined;
  height?: number | string | undefined;
  width?: number | string | undefined;
  aspectRatio?: string | undefined;
  borderRadius?: number | string | undefined;
  border?: string | undefined;
  className?: string | undefined;
  testId?: string | undefined;
  'data-testid'?: string | undefined;
  objectFit?: 'contain' | 'cover' | 'fill' | 'none' | 'scale-down' | undefined;
  children?: ReactNode | undefined;
  placeholderIcon?: ReactNode | undefined;
  overlay?: ReactNode | undefined;
}
