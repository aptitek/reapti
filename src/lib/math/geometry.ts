import { scalarMath } from './scalar.ts';

export interface Point2D {
  readonly x: number;
  readonly y: number;
}

export interface PolarOrigin {
  readonly cx: number;
  readonly cy: number;
  readonly offsetDeg?: number;
}

export interface BoxRect {
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
}

function polarToCartesian(
  origin: PolarOrigin,
  radius: number,
  angleDeg: number
): Point2D {
  const rad = scalarMath.degToRad(angleDeg + (origin.offsetDeg ?? 0));
  return {
    x: scalarMath.round2(origin.cx + radius * Math.cos(rad)),
    y: scalarMath.round2(origin.cy + radius * Math.sin(rad)),
  };
}

function cartesianToAngleDeg(dx: number, dy: number, offsetDeg = 0): number {
  return scalarMath.wrapMod(
    scalarMath.radToDeg(Math.atan2(dy, dx)) - offsetDeg,
    360
  );
}

function pointerToLocal(
  rect: BoxRect,
  clientX: number,
  clientY: number
): Point2D {
  return {
    x: clientX - rect.left,
    y: clientY - rect.top,
  };
}

function pointerToNormalized(
  rect: BoxRect,
  clientX: number,
  clientY: number
): Point2D {
  const local = pointerToLocal(rect, clientX, clientY);
  return {
    x: rect.width > 0 ? scalarMath.clamp01(local.x / rect.width) : 0.5,
    y: rect.height > 0 ? scalarMath.clamp01(local.y / rect.height) : 0.5,
  };
}

function isNonZeroRect(rect: BoxRect): boolean {
  return rect.width > 0 && rect.height > 0;
}

function isInRange(value: number, min: number, max: number): boolean {
  return value >= min && value <= max;
}

export const geometryMath = {
  polarToCartesian,
  cartesianToAngleDeg,
  pointerToLocal,
  pointerToNormalized,
  isNonZeroRect,
  isInRange,
} as const;
