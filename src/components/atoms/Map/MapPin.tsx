import React from 'react';
import { styled, keyframes, useTheme } from '@mui/material/styles';
import { enforceWcagContrast } from '../../../tokens/colorUtils.js';
import type { MapPinProps } from './Map.types.js';

const pulseAnimation = keyframes`
  0% {
    transform: translate(-50%, -50%) scale(0.6);
    opacity: 0.8;
  }
  50% {
    transform: translate(-50%, -50%) scale(1.6);
    opacity: 0.3;
  }
  100% {
    transform: translate(-50%, -50%) scale(2.6);
    opacity: 0;
  }
`;

const PinContainer = styled('div')({
  position: 'relative',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  pointerEvents: 'none',
});

const PinMarkerWrapper = styled('div')({
  position: 'relative',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: 36,
  height: 46,
});

const PinPulse = styled('div', {
  shouldForwardProp: (prop) => prop !== '$color',
})<{ $color?: string | undefined }>(({ theme, $color }) => ({
  position: 'absolute',
  top: '100%',
  left: '50%',
  width: 30,
  height: 30,
  borderRadius: '50%',
  backgroundColor: $color ?? theme.palette.primary.main,
  animation: `${pulseAnimation} 2s cubic-bezier(0.4, 0, 0.2, 1) infinite`,
  pointerEvents: 'none',
}));

const PinGroundDot = styled('div', {
  shouldForwardProp: (prop) => prop !== '$color',
})<{ $color?: string | undefined }>(({ theme, $color }) => ({
  position: 'absolute',
  top: '100%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: 6,
  height: 6,
  borderRadius: '50%',
  backgroundColor: $color ?? theme.palette.primary.main,
  boxShadow: `0 0 4px ${$color ?? theme.palette.primary.main}`,
  pointerEvents: 'none',
}));

const PinSvg = styled('svg')({
  position: 'relative',
  display: 'block',
  width: 36,
  height: 46,
  filter: 'drop-shadow(0 4px 6px rgba(0, 0, 0, 0.4))',
  zIndex: 1,
});

const PinLabel = styled('span', {
  shouldForwardProp: (prop) => prop !== '$color',
})<{ $color?: string | undefined }>(({ theme, $color }) => {
  const pinColor = $color ?? theme.palette.primary.main;
  const lightBg = theme.palette.background.paper;
  const lightTextColor = enforceWcagContrast(pinColor, lightBg);
  const darkBg = theme.palette.surfaceContainerLowest || theme.palette.background.paper;
  const darkTextColor = enforceWcagContrast(pinColor, darkBg);

  return {
    marginBottom: theme.spacings.compactHalf,
    padding: `${theme.spacings.micro}px ${theme.spacings.compact}px`,
    borderRadius: theme.shape.scale['full'],
    ...theme.typography.labelMedium,
    backgroundColor: lightBg,
    color: lightTextColor,
    boxShadow: theme.shadows[3],
    border: `${theme.strokes.thin}px solid ${theme.palette.divider}`,
    whiteSpace: 'nowrap',
    userSelect: 'none',
    ...theme.applyStyles('dark', {
      backgroundColor: darkBg,
      color: darkTextColor,
    }),
  };
});

const PIN_VIEWBOX = '0 0 36 46';
const PIN_PATH_DATA = 'M 18 46 C 14 36 2 26 2 16 A 16 16 0 1 1 34 16 C 34 26 22 36 18 46 Z';

export const MapPin: React.FC<MapPinProps> = ({ label, color, ariaLabel }) => {
  const theme = useTheme();
  const resolvedColor = color ?? theme.palette.primary.main;
  const pinAriaLabel =
    typeof ariaLabel === 'string' && ariaLabel.length > 0
      ? ariaLabel
      : typeof label === 'string' && label.length > 0
        ? label
        : undefined;

  return (
    <PinContainer aria-label={pinAriaLabel}>
      {typeof label === 'string' && label.length > 0 ? (
        <PinLabel $color={color}>{label}</PinLabel>
      ) : null}
      <PinMarkerWrapper>
        <PinPulse $color={color} />
        <PinGroundDot $color={color} />
        <PinSvg viewBox={PIN_VIEWBOX}>
          <path
            d={PIN_PATH_DATA}
            fill={resolvedColor}
            stroke={theme.palette.background.paper}
            strokeWidth={theme.strokes.medium}
          />
          <circle cx="18" cy="16" r="6" fill={theme.palette.primary.contrastText} />
        </PinSvg>
      </PinMarkerWrapper>
    </PinContainer>
  );
};

export default MapPin;
