import React from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import MapRoundedIcon from '@mui/icons-material/MapRounded';
import { styled } from '@mui/material/styles';
import { useTranslations } from '../../../i18n/index.js';

const FallbackContainer = styled(Box, {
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
  backgroundColor: theme.palette.grey[50],
  ...theme.applyStyles('dark', {
    backgroundColor: theme.palette.background.paper,
  }),
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  padding: theme.spacing(3),
  textAlign: 'center',
  boxSizing: 'border-box',
}));

export interface MapFallbackProps {
  message?: string | undefined;
  width?: string | number | undefined;
  height?: string | number | undefined;
  borderRadius?: string | number | undefined;
  border?: string | undefined;
  boxShadow?: string | undefined;
  aspectRatio?: string | number | undefined;
  className?: string | undefined;
  testId?: string | undefined;
}

export const MapFallback: React.FC<MapFallbackProps> = ({
  message,
  width,
  height,
  borderRadius,
  border,
  boxShadow,
  aspectRatio,
  className,
  testId = 'map-fallback',
}) => {
  const t = useTranslations();
  const displayMessage =
    typeof message === 'string' && message.length > 0 ? message : t.map.webglUnavailable;

  return (
    <FallbackContainer
      $width={width}
      $height={height}
      $borderRadius={borderRadius}
      $border={border}
      $boxShadow={boxShadow}
      $aspectRatio={aspectRatio}
      className={className}
      data-testid={testId}
      role="region"
      aria-label={displayMessage}
    >
      <MapRoundedIcon
        sx={{
          fontSize: 48,
          color: 'text.secondary',
          mb: 1.5,
          opacity: 0.6,
        }}
      />
      <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 360 }}>
        {displayMessage}
      </Typography>
    </FallbackContainer>
  );
};

export default MapFallback;
