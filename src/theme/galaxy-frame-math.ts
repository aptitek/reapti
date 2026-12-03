import type { GalaxyConfig, GalaxyPalette, GalaxyVec3 } from './galaxy-shaders';

export interface GalaxyPointerLike {
  readonly x: number;
  readonly y: number;
  readonly active: number;
}

const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));
const fract = (v: number): number => v - Math.floor(v);

const isLightBg = (bg: GalaxyVec3): number =>
  bg[0] * 0.299 + bg[1] * 0.587 + bg[2] * 0.114 >= 0.5 ? 1 : 0;

function rotateHueRgb(c: GalaxyVec3, deg: number): GalaxyVec3 {
  if (Math.abs(deg) <= 0.01) return c;
  const rad = (deg * Math.PI) / 180;
  const cs = Math.cos(rad);
  const k = 1 / 3;
  const s = Math.sqrt(k) * Math.sin(rad);
  const a = cs + (1 - cs) * k;
  const b = k * (1 - cs) - s;
  const d = k * (1 - cs) + s;
  return [
    clamp01(c[0] * a + c[1] * b + c[2] * d),
    clamp01(c[0] * d + c[1] * a + c[2] * b),
    clamp01(c[0] * b + c[1] * d + c[2] * a),
  ];
}

function bakeStarColor(
  c: GalaxyVec3,
  p: GalaxyPalette,
  cfg: GalaxyConfig
): GalaxyVec3 {
  const lift = isLightBg(p.bg) ? 0 : 0.28;
  const r = c[0] + (p.starWhite[0] - c[0]) * lift;
  const g = c[1] + (p.starWhite[1] - c[1]) * lift;
  const b = c[2] + (p.starWhite[2] - c[2]) * lift;
  const luma = r * 0.299 + g * 0.587 + b * 0.114;
  return rotateHueRgb(
    [
      clamp01(luma + (r - luma) * cfg.saturation),
      clamp01(luma + (g - luma) * cfg.saturation),
      clamp01(luma + (b - luma) * cfg.saturation),
    ],
    cfg.hueShift
  );
}

const forceDir = (m: GalaxyConfig['repulsionMode']): number =>
  m === 'attract' ? 1 : -1;

const makeRep = (repK: number, cx = 0, cy = 0) => ({
  repK,
  cx,
  cy,
  px: 0,
  py: 0,
});

function resolveRepulsion(
  c: GalaxyConfig,
  ptr: GalaxyPointerLike,
  aspect: number
) {
  const dir = forceDir(c.repulsionMode);
  if (c.autoCenterRepulsion > 0)
    return makeRep(dir * 0.05 * c.autoCenterRepulsion);
  if (c.mouseRepulsion) {
    return makeRep(
      dir * 0.05 * c.repulsionStrength * ptr.active,
      (ptr.x - c.focalX) * aspect,
      ptr.y - c.focalY
    );
  }
  return {
    repK: 0,
    cx: 0,
    cy: 0,
    px: (ptr.x - 0.5) * 0.1 * ptr.active,
    py: (ptr.y - 0.5) * 0.1 * ptr.active,
  };
}

const layerFade = (d: number): number => {
  const x = clamp01((d - 1) / -0.12);
  return d * x * x * (3 - 2 * x);
};

function computeLayers(c: GalaxyConfig, starSpeed: number) {
  const d0 = fract(starSpeed * c.speed);
  const d1 = fract(1 / 3 + starSpeed * c.speed);
  const d2 = fract(2 / 3 + starSpeed * c.speed);
  const sc = (d: number) => (17 + (0.7 - 17) * d) * c.density;
  return {
    scales: [sc(d0), sc(d1), sc(d2)] as const,
    fades: [layerFade(d0), layerFade(d1), layerFade(d2)] as const,
  };
}

function computeRotMatrix(c: GalaxyConfig, t: number) {
  const len = Math.hypot(c.rotX, c.rotY);
  const rx = len > 1e-5 ? c.rotX / len : 1;
  const ry = len > 1e-5 ? c.rotY / len : 0;
  const ca = Math.cos(t * c.rotationSpeed);
  const sa = Math.sin(t * c.rotationSpeed);
  return {
    m00: rx * ca - ry * sa,
    m01: rx * sa + ry * ca,
    m10: -rx * sa - ry * ca,
    m11: rx * ca - ry * sa,
  };
}

export const galaxyFrameMath = {
  isLightBg,
  bakeStarColor,
  resolveRepulsion,
  computeLayers,
  computeRotMatrix,
} as const;
