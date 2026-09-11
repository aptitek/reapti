import { describe, it, expect } from 'vitest';
import Map, {
  DEFAULT_MAP_COORDINATES,
  DEFAULT_MAP_ZOOM,
  DEFAULT_MAP_PITCH,
  DEFAULT_MAP_BEARING,
} from './Map.js';
import {
  getMapStyle,
  SOLARIZED_DARK_MAP_STYLE,
  SOLARIZED_LIGHT_MAP_STYLE,
} from './Map.mapStyle.js';
import { isWebGLSupported } from './webglDetection.js';
import MapPin from './MapPin.js';
import MapSkeleton from './MapSkeleton.js';
import MapFallback from './MapFallback.js';

describe('Map Atom & Utilities', () => {
  it('exports Map with correct displayName and default constants', () => {
    expect(Map).toBeDefined();
    expect(Map.displayName).toBe('Map');
    expect(DEFAULT_MAP_COORDINATES.lat).toBeCloseTo(48.7118, 4);
    expect(DEFAULT_MAP_COORDINATES.lon).toBeCloseTo(2.1698, 4);
    expect(DEFAULT_MAP_ZOOM).toBe(14.5);
    expect(DEFAULT_MAP_PITCH).toBe(55);
    expect(DEFAULT_MAP_BEARING).toBe(-25);
  });

  it('exports subcomponents properly', () => {
    expect(MapPin).toBeDefined();
    expect(MapSkeleton).toBeDefined();
    expect(MapFallback).toBeDefined();
  });

  it('resolves dark and light map styles', () => {
    const darkStyle = getMapStyle('dark');
    expect(darkStyle).toBe(SOLARIZED_DARK_MAP_STYLE);

    const lightStyle = getMapStyle('light');
    expect(lightStyle).toBe(SOLARIZED_LIGHT_MAP_STYLE);
  });

  it('applies custom vector tile source when providerUrl or apiKey is specified', () => {
    const customWithKey = getMapStyle('dark', { apiKey: 'test-key-123' });
    expect(customWithKey).not.toBe(SOLARIZED_DARK_MAP_STYLE);
    expect(customWithKey.sources['openmaptiles']).toBeDefined();

    const customWithUrl = getMapStyle('light', { providerUrl: 'https://custom.tiles/tile.json' });
    expect(customWithUrl).not.toBe(SOLARIZED_LIGHT_MAP_STYLE);
  });

  it('detects WebGL support gracefully', () => {
    const supported = isWebGLSupported();
    expect(typeof supported).toBe('boolean');
  });
});
