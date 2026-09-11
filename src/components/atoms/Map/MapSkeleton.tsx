import React from 'react';
import Box from '@mui/material/Box';
import Skeleton from '@mui/material/Skeleton';
import { styled } from '@mui/material/styles';

const SkeletonContainer = styled(Box, {
  shouldForwardProp: (prop) =>
    prop !== '$width' &&
    prop !== '$height' &&
    prop !== '$borderRadius' &&
    prop !== '$border' &&
    prop !== '$boxShadow' &&
    prop !== '$aspectRatio',
})<{
  $width?: string | number | undefined;
  $height?: string | number | undefined;
  $borderRadius?: string | number | undefined;
  $border?: string | undefined;
  $boxShadow?: string | undefined;
  $aspectRatio?: string | number | undefined;
}>(({ theme, $width, $height, $borderRadius, $border, $boxShadow, $aspectRatio }) => ({
  position: 'relative',
  width: $width ?? '100%',
  height: $height ?? '100%',
  minHeight: 200,
  aspectRatio: $aspectRatio,
  borderRadius: $borderRadius ?? 8,
  border: $border ?? `1px solid ${theme.palette.divider}`,
  boxShadow: $boxShadow,
  overflow: 'hidden',
  backgroundColor: theme.palette.background.paper,
}));

export interface MapSkeletonProps {
  width?: string | number | undefined;
  height?: string | number | undefined;
  borderRadius?: string | number | undefined;
  border?: string | undefined;
  boxShadow?: string | undefined;
  aspectRatio?: string | number | undefined;
  className?: string | undefined;
  testId?: string | undefined;
}

export const MapSkeleton: React.FC<MapSkeletonProps> = ({
  width,
  height,
  borderRadius,
  border,
  boxShadow,
  aspectRatio,
  className,
  testId = 'map-skeleton',
}) => {
  return (
    <SkeletonContainer
      $width={width}
      $height={height}
      $borderRadius={borderRadius}
      $border={border}
      $boxShadow={boxShadow}
      $aspectRatio={aspectRatio}
      className={className}
      data-testid={testId}
    >
      <Skeleton variant="rectangular" width="100%" height="100%" animation="wave" />
    </SkeletonContainer>
  );
};

export default MapSkeleton;
