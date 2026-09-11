import React, {
  forwardRef,
  useRef,
  useImperativeHandle,
  useMemo,
  useEffect,
  type ReactNode,
  type RefObject,
} from 'react';
import * as maplibregl from 'maplibre-gl';
import ReactMapGLMap, { Marker, type MapRef, type ErrorEvent } from 'react-map-gl/maplibre';
import 'maplibre-gl/dist/maplibre-gl.css';

import { styled, ThemeProvider, useTheme } from '@mui/material/styles';

import type { MapProps, MapCoordinates } from './Map.types.js';
import { getMapStyle } from './Map.mapStyle.js';
import { MapPin } from './MapPin.js';
import { MapSkeleton } from './MapSkeleton.js';
import { MapFallback } from './MapFallback.js';
import { isWebGLSupported } from './webglDetection.js';
import { getTheme } from '../../../tokens/theme.js';

interface StyledMapRootProps {
  $width?: string | number | undefined;
  $height?: string | number | undefined;
  $borderRadius?: string | number | undefined;
  $border?: string | undefined;
  $boxShadow?: string | undefined;
  $aspectRatio?: string | number | undefined;
}

const StyledMapRoot = styled('div', {
  shouldForwardProp: (prop) =>
    prop !== '$width' &&
    prop !== '$height' &&
    prop !== '$borderRadius' &&
    prop !== '$border' &&
    prop !== '$boxShadow' &&
    prop !== '$aspectRatio',
})<StyledMapRootProps>(
  ({ theme, $width, $height, $borderRadius, $border, $boxShadow, $aspectRatio }) => ({
    position: 'relative',
    width: $width ?? '100%',
    height: $height ?? '100%',
    aspectRatio: $aspectRatio,
    borderRadius: $borderRadius ?? 0,
    border: $border,
    boxShadow: $boxShadow,
    overflow: 'hidden',
    backgroundColor: theme.palette.background.default,
    boxSizing: 'border-box',

    '& .maplibregl-map': {
      width: '100% !important',
      height: '100% !important',
      fontFamily: 'inherit',
      cursor: 'grab',
    },
    '& .maplibregl-canvas': {
      outline: 'none',
      cursor: 'grab',
    },
    '&:active .maplibregl-canvas': {
      cursor: 'grabbing',
    },
    '& .maplibregl-canvas-container': {
      width: '100% !important',
      height: '100% !important',
    },
    '& .maplibregl-ctrl-attrib': {
      display: 'none !important',
    },
    '& .maplibregl-ctrl-logo': {
      display: 'none !important',
    },
  }),
);

export const DEFAULT_MAP_COORDINATES: MapCoordinates = {
  lat: 48.7118,
  lon: 2.1698,
};

export const DEFAULT_MAP_ZOOM = 14.5;
export const DEFAULT_MAP_PITCH = 55;
export const DEFAULT_MAP_BEARING = -25;
export const DEFAULT_MAP_MAX_PITCH = 85;

function resolveCoordinates(
  coordinates?: MapCoordinates,
  latitude?: number,
  longitude?: number,
): { lon: number; lat: number } {
  return {
    lon: coordinates?.lon ?? longitude ?? DEFAULT_MAP_COORDINATES.lon,
    lat: coordinates?.lat ?? latitude ?? DEFAULT_MAP_COORDINATES.lat,
  };
}

function useWorkerUrl(workerUrl?: string) {
  useEffect(() => {
    if (typeof window !== 'undefined' && typeof workerUrl === 'string' && workerUrl.length > 0) {
      maplibregl.setWorkerUrl(workerUrl);
    }
  }, [workerUrl]);
}

interface MapViewState {
  lon: number;
  lat: number;
  zoom: number;
  pitch: number;
  bearing: number;
}

function hasCoordsChanged(prev: MapViewState, next: MapViewState) {
  return prev.lon !== next.lon || prev.lat !== next.lat || prev.zoom !== next.zoom;
}

function syncMapCamera(
  mapRef: RefObject<MapRef | null>,
  target: MapViewState,
  coordsChanged: boolean,
) {
  try {
    if (!coordsChanged) {
      mapRef.current?.easeTo({
        pitch: target.pitch,
        bearing: target.bearing,
        duration: 1600,
      });
    } else {
      mapRef.current?.flyTo({
        center: [target.lon, target.lat],
        zoom: target.zoom,
        pitch: target.pitch,
        bearing: target.bearing,
      });
    }
  } catch {
    // Map might not be fully initialized yet
  }
}

function useMapCenterSync(mapRef: RefObject<MapRef | null>, target: MapViewState) {
  const prevCenterRef = useRef<MapViewState>(target);

  useEffect(() => {
    const prev = prevCenterRef.current;
    const coordsChanged = hasCoordsChanged(prev, target);
    const anglesChanged = prev.pitch !== target.pitch || prev.bearing !== target.bearing;

    if (coordsChanged || anglesChanged) {
      syncMapCamera(mapRef, target, coordsChanged);
      prevCenterRef.current = target;
    }
  }, [mapRef, target]);
}

function toggleMapInteractions(map: ReturnType<MapRef['getMap']>, interactive: boolean) {
  if (interactive) {
    map.scrollZoom.enable();
    map.boxZoom.enable();
    map.dragRotate.enable();
    map.dragPan.enable();
    map.keyboard.enable();
    map.doubleClickZoom.enable();
    map.touchZoomRotate.enable();
  } else {
    map.scrollZoom.disable();
    map.boxZoom.disable();
    map.dragRotate.disable();
    map.dragPan.disable();
    map.keyboard.disable();
    map.doubleClickZoom.disable();
    map.touchZoomRotate.disable();
  }
}

function useMapInteractivity(mapRef: RefObject<MapRef | null>, interactive: boolean) {
  useEffect(() => {
    const map = mapRef.current?.getMap();
    if (!map) return;
    toggleMapInteractions(map, interactive);
  }, [mapRef, interactive]);
}

function resolveActiveMode(themeMode?: 'dark' | 'light'): 'dark' | 'light' {
  if (themeMode !== undefined) return themeMode;
  if (typeof document !== 'undefined') {
    const dataTheme = document.documentElement.getAttribute('data-theme');
    if (dataTheme === 'light') return 'light';
  }
  return 'dark';
}

function normalizeCameraProps(props: MapProps) {
  return {
    zoom: props.zoom ?? DEFAULT_MAP_ZOOM,
    pitch: props.pitch ?? DEFAULT_MAP_PITCH,
    bearing: props.bearing ?? DEFAULT_MAP_BEARING,
    maxPitch: props.maxPitch ?? DEFAULT_MAP_MAX_PITCH,
  };
}

function normalizeLayoutProps(props: MapProps) {
  return {
    width: props.width ?? '100%',
    height: props.height ?? '100%',
    interactive: props.interactive ?? true,
    showPin: props.showPin ?? true,
    isLoading: props.isLoading ?? false,
    disableWebGL: props.disableWebGL ?? false,
    attributionControl: props.attributionControl ?? false,
    preserveDrawingBuffer: props.preserveDrawingBuffer ?? true,
    dataTestId: props['data-testid'] ?? 'map-root',
  };
}

interface NonInteractiveViewProps {
  isLoading: boolean;
  hasWebGL: boolean;
  fallback?: ReactNode | undefined;
  fallbackMessage?: string | undefined;
  width: string | number;
  height: string | number;
  borderRadius?: string | number | undefined;
  border?: string | undefined;
  boxShadow?: string | undefined;
  aspectRatio?: string | number | undefined;
  className?: string | undefined;
  dataTestId: string;
}

function renderNonInteractiveView({
  isLoading,
  hasWebGL,
  fallback,
  fallbackMessage,
  width,
  height,
  borderRadius,
  border,
  boxShadow,
  aspectRatio,
  className,
  dataTestId,
}: NonInteractiveViewProps): ReactNode {
  if (isLoading) {
    return (
      <MapSkeleton
        width={width}
        height={height}
        borderRadius={borderRadius}
        border={border}
        boxShadow={boxShadow}
        aspectRatio={aspectRatio}
        className={className}
        testId={`${dataTestId}-skeleton`}
      />
    );
  }

  if (!hasWebGL) {
    if (fallback !== undefined && fallback !== null) {
      return fallback;
    }
    return (
      <MapFallback
        message={fallbackMessage}
        width={width}
        height={height}
        borderRadius={borderRadius}
        border={border}
        boxShadow={boxShadow}
        aspectRatio={aspectRatio}
        className={className}
        testId={`${dataTestId}-fallback`}
      />
    );
  }

  return null;
}

function isWebglError(e: ErrorEvent): boolean {
  const errorMsg = e.error.message.toLowerCase();
  return (
    errorMsg.includes('webgl') ||
    errorMsg.includes('context lost') ||
    errorMsg.includes('could not initialize')
  );
}

function useWebglState(disableWebGL: boolean) {
  const isSupported = useMemo(() => isWebGLSupported(), []);
  const [webglError, setWebglError] = React.useState(false);
  const hasWebGL = !disableWebGL && isSupported && !webglError;
  return { hasWebGL, setWebglError };
}

function useResolvedMapStyle(props: MapProps, resolvedMode: 'dark' | 'light') {
  return useMemo(() => {
    if (props.mapStyle !== undefined) return props.mapStyle;
    return getMapStyle(resolvedMode, {
      apiKey: props.tileProviderKey,
      providerUrl: props.providerUrl,
      enable3dBuildings: props.enable3dBuildings,
    });
  }, [
    props.mapStyle,
    resolvedMode,
    props.tileProviderKey,
    props.providerUrl,
    props.enable3dBuildings,
  ]);
}

function computeMapExtraProps(
  layout: ReturnType<typeof normalizeLayoutProps>,
  onLoad?: MapProps['onLoad'],
) {
  return {
    ...(layout.attributionControl === false ? { attributionControl: false as const } : {}),
    ...(layout.preserveDrawingBuffer
      ? { canvasContextAttributes: { preserveDrawingBuffer: true, antialias: true } }
      : {}),
    ...(onLoad !== undefined ? { onLoad } : {}),
  };
}

function useActiveTheme(themeMode?: 'dark' | 'light', resolvedMode: 'dark' | 'light' = 'dark') {
  const outerTheme = useTheme();
  return useMemo(() => {
    if (themeMode !== undefined) {
      return getTheme(themeMode);
    }
    if ('spacings' in outerTheme) {
      return outerTheme;
    }
    return getTheme(resolvedMode);
  }, [themeMode, outerTheme, resolvedMode]);
}

export const Map = forwardRef<MapRef, MapProps>(function AtomicMapComponent(props, ref) {
  const camera = normalizeCameraProps(props);
  const layout = normalizeLayoutProps(props);
  const resolvedMode = resolveActiveMode(props.themeMode);
  const activeTheme = useActiveTheme(props.themeMode, resolvedMode);
  const { hasWebGL, setWebglError } = useWebglState(layout.disableWebGL);

  const mapRef = useRef<MapRef | null>(null);
  useImperativeHandle(ref, () => mapRef.current as MapRef, []);
  useWorkerUrl(props.workerUrl);

  const { lon: resolvedLon, lat: resolvedLat } = resolveCoordinates(
    props.coordinates,
    props.latitude,
    props.longitude,
  );

  const viewState = useMemo(
    () => ({
      lon: resolvedLon,
      lat: resolvedLat,
      zoom: camera.zoom,
      pitch: camera.pitch,
      bearing: camera.bearing,
    }),
    [resolvedLon, resolvedLat, camera.zoom, camera.pitch, camera.bearing],
  );

  useMapCenterSync(mapRef, viewState);
  useMapInteractivity(mapRef, layout.interactive);

  const resolvedMapStyle = useResolvedMapStyle(props, resolvedMode);

  const handleMapError = (e: ErrorEvent) => {
    if (isWebglError(e)) {
      setWebglError(true);
    }
    props.onError?.(e);
  };

  const nonInteractiveElement = renderNonInteractiveView({
    isLoading: layout.isLoading,
    hasWebGL,
    fallback: props.fallback,
    fallbackMessage: props.fallbackMessage,
    width: layout.width,
    height: layout.height,
    borderRadius: props.borderRadius,
    border: props.border,
    boxShadow: props.boxShadow,
    aspectRatio: props.aspectRatio,
    className: props.className,
    dataTestId: layout.dataTestId,
  });

  if (nonInteractiveElement !== null) {
    return <ThemeProvider theme={activeTheme}>{nonInteractiveElement}</ThemeProvider>;
  }

  const extraProps = computeMapExtraProps(layout, props.onLoad);

  return (
    <ThemeProvider theme={activeTheme}>
      <StyledMapRoot
        $width={layout.width}
        $height={layout.height}
        $borderRadius={props.borderRadius}
        $border={props.border}
        $boxShadow={props.boxShadow}
        $aspectRatio={props.aspectRatio}
        className={props.className}
        data-testid={layout.dataTestId}
        onClick={props.onClick}
      >
        <ReactMapGLMap
          ref={mapRef}
          mapLib={maplibregl}
          initialViewState={{
            longitude: resolvedLon,
            latitude: resolvedLat,
            zoom: camera.zoom,
            pitch: props.initialPitch ?? camera.pitch,
            bearing: props.initialBearing ?? camera.bearing,
          }}
          maxPitch={camera.maxPitch}
          mapStyle={resolvedMapStyle}
          interactive={layout.interactive}
          dragPan={layout.interactive}
          scrollZoom={layout.interactive}
          doubleClickZoom={layout.interactive}
          dragRotate={layout.interactive}
          pitchWithRotate={layout.interactive}
          {...extraProps}
          styleDiffing={false}
          onError={handleMapError}
          data-testid="maplibre-gl-map"
        >
          {layout.showPin && (
            <Marker
              longitude={resolvedLon}
              latitude={resolvedLat}
              anchor="bottom"
              data-testid="maplibre-marker"
            >
              <MapPin
                label={props.pinLabel}
                color={props.pinColor}
                ariaLabel={props.pinAriaLabel}
              />
            </Marker>
          )}
          {props.children}
        </ReactMapGLMap>
      </StyledMapRoot>
    </ThemeProvider>
  );
});

Map.displayName = 'Map';
export default Map;
