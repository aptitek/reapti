import { solarizedPalette } from '../../tokens/md3.ts';

export interface BlackholePalette {
  readonly accents: readonly string[];
  readonly voidDeep: string;
  readonly voidCore: string;
  readonly voidRim: string;
  readonly voidSurface: string;
  readonly coreShadow: string;
  readonly textureLight: string;
}

const ACCENT_THEME_VARS = [
  '--theme-primary',
  '--theme-info',
  '--theme-tertiary',
  '--theme-secondary',
  '--theme-warning',
] as const;

function parseRgb(hex: string): {
  readonly r: number;
  readonly g: number;
  readonly b: number;
} {
  const clean = hex.startsWith('#') ? hex.slice(1) : hex;
  const full = clean.length === 6 ? clean : solarizedPalette.base03.slice(1);
  return {
    r: Number.parseInt(full.slice(0, 2), 16),
    g: Number.parseInt(full.slice(2, 4), 16),
    b: Number.parseInt(full.slice(4, 6), 16),
  };
}

function hexWithAlpha(hex: string, alpha: number, scale = 1): string {
  const rgb = parseRgb(hex);
  const c = (v: number) => Math.max(0, Math.min(255, Math.round(v * scale)));
  return [
    'rgba',
    '(',
    [c(rgb.r), c(rgb.g), c(rgb.b), alpha].join(', '),
    ')',
  ].join('');
}

export const DEFAULT_BLACKHOLE_PALETTE: BlackholePalette = {
  accents: [
    solarizedPalette.green,
    solarizedPalette.cyan,
    solarizedPalette.blue,
    solarizedPalette.magenta,
    solarizedPalette.yellow,
  ],
  voidDeep: hexWithAlpha(solarizedPalette.base03, 1, 0.19),
  voidCore: hexWithAlpha(solarizedPalette.base03, 1, 0.47),
  voidRim: hexWithAlpha(solarizedPalette.base03, 1, 0.8),
  voidSurface: solarizedPalette.base03,
  coreShadow: hexWithAlpha(solarizedPalette.base03, 1, 0),
  textureLight: hexWithAlpha(solarizedPalette.base3, 0.018),
};

const readTokenOr = (
  readVar: (n: string) => string,
  name: string,
  fb: string
): string => readVar(name).trim() || fb;

function resolveBlackholePalette(
  readVar?: (name: string) => string
): BlackholePalette {
  if (!readVar) return DEFAULT_BLACKHOLE_PALETTE;
  const fb = DEFAULT_BLACKHOLE_PALETTE.accents;
  const accents = ACCENT_THEME_VARS.map((v, i) =>
    readTokenOr(readVar, v, fb[i] ?? solarizedPalette.cyan)
  );
  return {
    ...DEFAULT_BLACKHOLE_PALETTE,
    accents,
    voidSurface: readTokenOr(readVar, '--theme-scrim', solarizedPalette.base03),
  };
}

export const blackholePalette = {
  DEFAULT_BLACKHOLE_PALETTE,
  hexWithAlpha,
  resolveBlackholePalette,
} as const;
