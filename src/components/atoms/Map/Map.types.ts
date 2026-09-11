import type { ReactNode } from 'react';
import type { MapRef, ErrorEvent, MapEvent } from 'react-map-gl/maplibre';
import type { StyleSpecification } from 'maplibre-gl';

export interface MapCoordinates {
  lat: number;
  lon: number;
}

export interface MapPinProps {
  label?: string | undefined;
  color?: string | undefined;
  ariaLabel?: string | undefined;
}

export interface GetMapStyleOptions {
  apiKey?: string | undefined;
  providerUrl?: string | undefined;
  enable3dBuildings?: boolean | undefined;
}

export interface MapProps {
  coordinates?: MapCoordinates | undefined;
  latitude?: number | undefined;
  longitude?: number | undefined;
  zoom?: number | undefined;
  pitch?: number | undefined;
  bearing?: number | undefined;
  maxPitch?: number | undefined;
  initialPitch?: number | undefined;
  initialBearing?: number | undefined;

  mapStyle?: string | StyleSpecification | undefined;
  themeMode?: 'dark' | 'light' | undefined;
  tileProviderKey?: string | undefined;
  providerUrl?: string | undefined;
  enable3dBuildings?: boolean | undefined;

  width?: string | number | undefined;
  height?: string | number | undefined;
  borderRadius?: string | number | undefined;
  border?: string | undefined;
  boxShadow?: string | undefined;
  aspectRatio?: string | number | undefined;

  interactive?: boolean | undefined;
  showPin?: boolean | undefined;
  pinLabel?: string | undefined;
  pinColor?: string | undefined;
  pinAriaLabel?: string | undefined;

  isLoading?: boolean | undefined;
  disableWebGL?: boolean | undefined;
  fallback?: ReactNode | undefined;
  fallbackMessage?: string | undefined;

  attributionControl?:
    boolean | 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left' | undefined;
  preserveDrawingBuffer?: boolean | undefined;
  workerUrl?: string | undefined;

  onLoad?: ((event: MapEvent) => void) | undefined;
  onError?: ((event: ErrorEvent) => void) | undefined;
  onClick?: ((event: React.MouseEvent<HTMLDivElement>) => void) | undefined;

  className?: string | undefined;
  children?: ReactNode | undefined;
  'data-testid'?: string | undefined;
}

export type { MapRef, ErrorEvent, MapEvent };
