import type {
  DataDrivenPropertyValueSpecification,
  FilterSpecification,
  LayerSpecification,
  LightSpecification,
  SkySpecification,
  StyleSpecification,
} from 'maplibre-gl';
import {
  DEFAULT_THEME,
  DEFAULT_THEME_MODE,
  type ThemeMode,
  type ThemeName,
  type ThemeSemanticPalette,
} from '../tokens/md3';
import { getThemeDefinition } from './theme-engine';
type MapStyleOptions = {
  readonly theme?: ThemeName;
  readonly mode?: ThemeMode;
  readonly providerUrl?: string;
  readonly enable3dBuildings?: boolean;
};
const DEFAULT_TILE_URL = 'https://tiles.openfreemap.org/planet';
const DEFAULT_SPRITE = 'https://tiles.openfreemap.org/sprites/ofm_f384/ofm';
const DEFAULT_GLYPHS =
  'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf';
const SRC = 'openmaptiles';
const matchClass = (cls: readonly string[]): FilterSpecification => [
  'match',
  ['get', 'class'],
  [...cls],
  true,
  false,
];
const zoomWidth = (
  z0: number,
  w0: number,
  w1: number
): DataDrivenPropertyValueSpecification<number> => [
  'interpolate',
  ['linear'],
  ['zoom'],
  z0,
  w0,
  18,
  w1,
];
const fillLayer = (
  id: string,
  layer: string,
  spec: {
    readonly color: string;
    readonly opacity: number;
    readonly filter?: FilterSpecification;
  }
): LayerSpecification => ({
  id,
  type: 'fill',
  source: SRC,
  'source-layer': layer,
  ...(spec.filter ? { filter: spec.filter } : {}),
  paint: { 'fill-color': spec.color, 'fill-opacity': spec.opacity },
});
type RoadStops = Readonly<{ z: number; min: number; max: number }>;
const roadLayer = (
  id: string,
  cls: readonly string[],
  spec: { readonly color: string; readonly stops: RoadStops }
): LayerSpecification => ({
  id,
  type: 'line',
  source: SRC,
  'source-layer': 'transportation',
  filter: matchClass(cls),
  layout: { 'line-cap': 'round', 'line-join': 'round' },
  paint: {
    'line-color': spec.color,
    'line-width': zoomWidth(spec.stops.z, spec.stops.min, spec.stops.max),
  },
});
const textFont = (bold: boolean): string[] => [
  bold ? 'Noto Sans Bold' : 'Noto Sans Regular',
];
const labelLayout = (spec: {
  readonly bold: boolean;
  readonly line: boolean;
}) => ({
  ...(spec.line ? { 'symbol-placement': 'line' as const } : {}),
  'text-font': textFont(spec.bold),
  'text-size': spec.bold ? 12 : 11,
});
const labelLayer = (
  id: string,
  layer: string,
  spec: {
    readonly p: ThemeSemanticPalette;
    readonly bold: boolean;
    readonly line: boolean;
  }
): LayerSpecification => ({
  id,
  type: 'symbol',
  source: SRC,
  'source-layer': layer,
  ...(spec.line ? { minzoom: 13 } : {}),
  layout: {
    ...labelLayout(spec),
    'text-field': ['coalesce', ['get', 'name'], ''],
  },
  paint: {
    'text-color': spec.p.onSurface,
    'text-halo-color': spec.p.surface,
    'text-halo-width': 1.5,
  },
});
const buildBaseLayers = (p: ThemeSemanticPalette): LayerSpecification[] => [
  {
    id: 'background',
    type: 'background',
    paint: { 'background-color': p.surface },
  },
  fillLayer('landuse', 'landuse', {
    color: p.surfaceContainerLow,
    opacity: 0.72,
  }),
  fillLayer('park', 'park', { color: p.secondaryContainer, opacity: 0.42 }),
  fillLayer('landcover-green', 'landcover', {
    color: p.secondaryContainer,
    opacity: 0.45,
    filter: matchClass(['grass', 'wood']),
  }),
  fillLayer('water', 'water', { color: p.info, opacity: 0.28 }),
  {
    id: 'waterway',
    type: 'line',
    source: SRC,
    'source-layer': 'waterway',
    layout: { 'line-cap': 'round' },
    paint: { 'line-color': p.info, 'line-width': zoomWidth(12, 1, 4) },
  },
];
const buildRoadLayers = (p: ThemeSemanticPalette): LayerSpecification[] => [
  roadLayer('road-path', ['path', 'service', 'track'], {
    color: p.outlineVariant,
    stops: { z: 13, min: 0.8, max: 3.5 },
  }),
  roadLayer('road-minor', ['minor', 'tertiary'], {
    color: p.surfaceContainerHighest,
    stops: { z: 12, min: 1.4, max: 8 },
  }),
  roadLayer('road-primary', ['primary', 'secondary', 'trunk'], {
    color: p.info,
    stops: { z: 11, min: 1.8, max: 11 },
  }),
  roadLayer('road-motorway', ['motorway'], {
    color: p.warning,
    stops: { z: 10, min: 2.2, max: 13 },
  }),
];
const extExpr = (
  a: string,
  b: string,
  fallback: number
): DataDrivenPropertyValueSpecification<number> => [
  'interpolate',
  ['linear'],
  ['zoom'],
  13,
  0,
  14,
  ['coalesce', ['get', a], ['get', b], fallback],
];
const buildBuildingLayers = (
  color: string,
  enable3d: boolean
): LayerSpecification[] => {
  const base = fillLayer('building', 'building', { color, opacity: 0.55 });
  if (!enable3d) return [base];
  return [
    base,
    {
      id: 'building-3d',
      type: 'fill-extrusion',
      source: SRC,
      'source-layer': 'building',
      minzoom: 13,
      paint: {
        'fill-extrusion-color': color,
        'fill-extrusion-height': extExpr('render_height', 'height', 12),
        'fill-extrusion-base': extExpr('render_min_height', 'min_height', 0),
        'fill-extrusion-opacity': 0.9,
      },
    },
  ];
};
const buildSky = (
  p: ThemeSemanticPalette,
  mode: ThemeMode
): SkySpecification => ({
  'sky-color': mode === 'light' ? p.tertiary : p.background,
  'horizon-color': mode === 'light' ? p.background : p.surface,
  'fog-color': p.surface,
  'sky-horizon-blend': 0.8,
  'horizon-fog-blend': 0.5,
  'fog-ground-blend': 0.5,
});
const buildLight = (
  p: ThemeSemanticPalette,
  mode: ThemeMode
): LightSpecification => ({
  anchor: 'viewport',
  color: mode === 'light' ? p.surfaceBright : p.onSurfaceVariant,
  intensity: 0.45,
  position: [1.15, 210, 45],
});
const pickTheme = (o?: MapStyleOptions): ThemeName => o?.theme ?? DEFAULT_THEME;
const pickMode = (o?: MapStyleOptions): ThemeMode =>
  o?.mode ?? DEFAULT_THEME_MODE;
const pickUrl = (o?: MapStyleOptions): string =>
  o?.providerUrl ?? DEFAULT_TILE_URL;
const pick3d = (o?: MapStyleOptions): boolean => o?.enable3dBuildings !== false;
function buildMapStyle(options?: MapStyleOptions): StyleSpecification {
  const mode = pickMode(options);
  const def = getThemeDefinition(pickTheme(options));
  const p = def.modes[mode];
  return {
    version: 8,
    sources: { [SRC]: { type: 'vector', url: pickUrl(options) } },
    sprite: DEFAULT_SPRITE,
    glyphs: DEFAULT_GLYPHS,
    sky: buildSky(p, mode),
    light: buildLight(p, mode),
    layers: [
      ...buildBaseLayers(p),
      ...buildRoadLayers(p),
      ...buildBuildingLayers(def.modes.dark.outline, pick3d(options)),
      labelLayer('road-label', 'transportation_name', {
        p,
        bold: false,
        line: true,
      }),
      labelLayer('place-label', 'place', { p, bold: true, line: false }),
    ],
  };
}
export const mapStyle = { DEFAULT_TILE_URL, buildMapStyle };
