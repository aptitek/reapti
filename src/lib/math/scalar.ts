const DEG_TO_RAD_FACTOR = Math.PI / 180;
const RAD_TO_DEG_FACTOR = 180 / Math.PI;

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function clamp01(value: number): number {
  return clamp(value, 0, 1);
}

function clampRatio(value: number, min: number, max: number): number {
  const span = max - min;
  if (span <= 0) return 0;
  return clamp01((value - min) / span);
}

function lerp(start: number, end: number, t: number): number {
  return start + (end - start) * t;
}

function easeOutCubic(t: number): number {
  const inv = 1 - clamp01(t);
  return 1 - inv * inv * inv;
}

function normalizeZero(value: number): number {
  return Object.is(value, -0) ? 0 : value;
}

function roundTo(value: number, decimals: number): number {
  const factor = 10 ** decimals;
  return normalizeZero(Math.round(value * factor) / factor);
}

function round1(value: number): number {
  return roundTo(value, 1);
}

function round2(value: number): number {
  return roundTo(value, 2);
}

function wrapMod(value: number, modulus: number): number {
  return normalizeZero(((value % modulus) + modulus) % modulus);
}

function shortestAngleDeg(fromDeg: number, toDeg: number): number {
  const raw = wrapMod(toDeg - fromDeg, 360);
  return raw >= 180 ? raw - 360 : raw;
}

function degToRad(deg: number): number {
  return deg * DEG_TO_RAD_FACTOR;
}

function radToDeg(rad: number): number {
  return rad * RAD_TO_DEG_FACTOR;
}

function pad2(value: number): string {
  return String(Math.trunc(value)).padStart(2, '0');
}

function appendCapped<T>(
  existing: readonly T[],
  incoming: readonly T[],
  max: number
): readonly T[] {
  const combined = [...existing, ...incoming];
  return combined.slice(Math.max(0, combined.length - Math.max(0, max)));
}

export const scalarMath = {
  clamp,
  clamp01,
  clampRatio,
  lerp,
  easeOutCubic,
  roundTo,
  round1,
  round2,
  wrapMod,
  shortestAngleDeg,
  degToRad,
  radToDeg,
  pad2,
  appendCapped,
} as const;
