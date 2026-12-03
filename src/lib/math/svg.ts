import { geometryMath, type Point2D, type PolarOrigin } from './geometry.ts';

export interface ArcSpan {
  readonly startDeg: number;
  readonly sweepDeg: number;
}

interface ArcGeometry {
  readonly start: Point2D;
  readonly arc: string;
}

function computeArcGeometry(
  origin: PolarOrigin,
  radius: number,
  span: ArcSpan
): ArcGeometry {
  const start = geometryMath.polarToCartesian(origin, radius, span.startDeg);
  const end = geometryMath.polarToCartesian(
    origin,
    radius,
    span.startDeg + span.sweepDeg
  );
  const largeArc = Math.abs(span.sweepDeg) > 180 ? 1 : 0;
  const sweepFlag = span.sweepDeg >= 0 ? 1 : 0;
  return {
    start,
    arc: `A ${radius} ${radius} 0 ${largeArc} ${sweepFlag} ${end.x} ${end.y}`,
  };
}

function buildArcPath(
  origin: PolarOrigin,
  radius: number,
  span: ArcSpan
): string {
  const g = computeArcGeometry(origin, radius, span);
  return `M ${g.start.x} ${g.start.y} ${g.arc}`;
}

function buildSectorPath(
  origin: PolarOrigin,
  radius: number,
  span: ArcSpan
): string {
  const g = computeArcGeometry(origin, radius, span);
  return `M ${origin.cx} ${origin.cy} L ${g.start.x} ${g.start.y} ${g.arc} Z`;
}

function formatSegment(point: Point2D, index: number): string {
  const cmd = index === 0 ? 'M' : 'L';
  return `${cmd} ${point.x} ${point.y}`;
}

function buildPolylinePath(
  points: readonly Point2D[],
  closed?: boolean
): string {
  if (points.length === 0) return '';
  const body = points.map(formatSegment).join(' ');
  return closed ? `${body} Z` : body;
}

export const svgMath = {
  buildArcPath,
  buildSectorPath,
  buildPolylinePath,
} as const;
