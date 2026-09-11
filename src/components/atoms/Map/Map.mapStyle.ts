import type { StyleSpecification } from 'maplibre-gl';
import solarizedDarkJson from './styles/solarized-dark.style.json';
import solarizedLightJson from './styles/solarized-light.style.json';
import type { GetMapStyleOptions } from './Map.types.js';

export const SOLARIZED_DARK_MAP_STYLE = solarizedDarkJson as unknown as StyleSpecification;
export const SOLARIZED_LIGHT_MAP_STYLE = solarizedLightJson as unknown as StyleSpecification;

function shouldReturnBaseStyle(options?: GetMapStyleOptions): boolean {
  if (options === undefined) {
    return true;
  }
  const hasNoApiKey = typeof options.apiKey !== 'string' || options.apiKey.length === 0;
  const hasNoProviderUrl =
    typeof options.providerUrl !== 'string' || options.providerUrl.length === 0;
  return hasNoApiKey && hasNoProviderUrl && options.enable3dBuildings !== false;
}

function resolveTileSources(
  sources: StyleSpecification['sources'],
  options: GetMapStyleOptions,
): StyleSpecification['sources'] {
  if (typeof options.providerUrl === 'string' && options.providerUrl.length > 0) {
    return {
      ...sources,
      openmaptiles: {
        type: 'vector',
        url: options.providerUrl,
      },
    };
  }
  if (typeof options.apiKey === 'string' && options.apiKey.length > 0) {
    return {
      ...sources,
      openmaptiles: {
        type: 'vector',
        url: `https://api.maptiler.com/tiles/v3/tiles.json?key=${options.apiKey}`,
      },
    };
  }
  return sources;
}

function resolveTileLayers(
  layers: StyleSpecification['layers'],
  options: GetMapStyleOptions,
): StyleSpecification['layers'] {
  if (options.enable3dBuildings === false) {
    return layers.filter((layer) => layer.id !== 'building-3d');
  }
  return layers;
}

/**
 * Returns a MapLibre GL style object based on current theme mode ("dark" | "light")
 * and optional custom vector tile provider or MapTiler API key.
 */
export function getMapStyle(
  mode: 'light' | 'dark' = 'dark',
  options?: GetMapStyleOptions,
): StyleSpecification {
  const base = mode === 'dark' ? SOLARIZED_DARK_MAP_STYLE : SOLARIZED_LIGHT_MAP_STYLE;

  if (shouldReturnBaseStyle(options) || options === undefined) {
    return base;
  }

  const customStyle = JSON.parse(JSON.stringify(base)) as StyleSpecification;
  return {
    ...customStyle,
    sources: resolveTileSources(customStyle.sources, options),
    layers: resolveTileLayers(customStyle.layers, options),
  };
}
