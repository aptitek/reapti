export type IconVariant = 'outlined' | 'rounded' | 'sharp';
export type IconGrade = 'low' | 'medium' | 'high';
export type IconWeight = 100 | 200 | 300 | 400 | 500 | 600 | 700;

export type IconHost = Readonly<{
  getAttribute?: (name: string) => string | null;
  setAttribute?: (name: string, value: string) => void;
  replaceChildren?: () => void;
  insertAdjacentHTML?: (pos: InsertPosition, html: string) => void;
  style?: Readonly<{ setProperty: (name: string, value: string) => void }>;
}>;

export interface IconProps {
  readonly id?: string;
  readonly name?: string;
  readonly path?: string;
  readonly variant?: IconVariant;
  readonly filled?: boolean;
  readonly weight?: IconWeight;
  readonly grade?: IconGrade;
  readonly opticalSize?: number;
  readonly ariaLabel?: string;
  readonly className?: string;
  readonly dataTestId?: string;
}

type StrokeCaps = Readonly<{ cap: string; join: string }>;

const BRAND_ICON_REGISTRY = new Map<string, string>();

const VARIANT_CAPS: Readonly<Record<IconVariant, StrokeCaps>> = {
  outlined: { cap: 'butt', join: 'miter' },
  rounded: { cap: 'round', join: 'round' },
  sharp: { cap: 'square', join: 'miter' },
};

const WEIGHT_STROKE: Readonly<Record<IconWeight, number>> = {
  100: 0.75,
  200: 0.95,
  300: 1.15,
  400: 1.4,
  500: 1.65,
  600: 1.9,
  700: 2.15,
};

const GRADE_DELTA: Readonly<Record<IconGrade, number>> = {
  low: -0.15,
  medium: 0,
  high: 0.25,
};

export const registerBrandIcon = (name: string, path: string): void => {
  BRAND_ICON_REGISTRY.set(name, path);
};

const clampOpticalSize = (value?: number): number =>
  Math.max(20, Math.min(48, Math.round(value ?? 24)));

const resolveBrandPath = (name?: string): string | undefined =>
  name ? BRAND_ICON_REGISTRY.get(name) : undefined;

const resolveIconPath = (props: IconProps): string | undefined =>
  props.path ?? resolveBrandPath(props.name);

const computeStrokeWidth = (weight: IconWeight, grade: IconGrade): number => {
  const raw = WEIGHT_STROKE[weight] + GRADE_DELTA[grade];
  return Math.round(Math.max(0.5, Math.min(2.5, raw)) * 100) / 100;
};

const resolveFilledStroke = (weight: IconWeight, grade: IconGrade): number => {
  const delta = (weight - 400) / 600 + GRADE_DELTA[grade];
  return Math.max(0, Math.round(delta * 100) / 100);
};

const resolveVariant = (v?: IconVariant): IconVariant => v ?? 'outlined';
const resolveWeight = (w?: IconWeight): IconWeight => w ?? 400;
const resolveGrade = (g?: IconGrade): IconGrade => g ?? 'medium';
const resolveFillColor = (filled: boolean): string =>
  filled ? 'currentColor' : 'none';
const resolveStrokeColor = (width: number): string =>
  width > 0 ? 'currentColor' : 'none';

const resolveStrokeSpec = (
  filled: boolean,
  weight: IconWeight,
  grade: IconGrade
) => {
  const width = filled
    ? resolveFilledStroke(weight, grade)
    : computeStrokeWidth(weight, grade);
  return {
    fill: resolveFillColor(filled),
    stroke: resolveStrokeColor(width),
    width,
  };
};

function buildBrandSvg(props: IconProps, path: string): string {
  const caps = VARIANT_CAPS[resolveVariant(props.variant)];
  const spec = resolveStrokeSpec(
    Boolean(props.filled),
    resolveWeight(props.weight),
    resolveGrade(props.grade)
  );
  return `<svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" aria-hidden="true" focusable="false"><path d="${path}" fill="${spec.fill}" stroke="${spec.stroke}" stroke-width="${spec.width}" stroke-linecap="${caps.cap}" stroke-linejoin="${caps.join}" /></svg>`;
}

const applyHostSize = (host: IconHost, opticalSize?: number): void => {
  host.style?.setProperty(
    '--reapti-icon-size',
    `${clampOpticalSize(opticalSize)}px`
  );
};

const setHostSvgAttr = (host: IconHost, svg: string): void => {
  host.setAttribute?.('data-icon-svg', svg);
};

const clearHostChildren = (host: IconHost): void => {
  host.replaceChildren?.();
};

const replaceHostSvg = (host: IconHost, svg: string): void => {
  setHostSvgAttr(host, svg);
  clearHostChildren(host);
  host.insertAdjacentHTML?.('afterbegin', svg);
};

const mountBrandSvg = (host: IconHost, svg: string): void => {
  const current = host.getAttribute ? host.getAttribute('data-icon-svg') : null;
  if (current === svg) return;
  replaceHostSvg(host, svg);
};

function syncBrandIconHost(host: IconHost | null, props: IconProps): void {
  const path = resolveIconPath(props);
  if (!host || !path) return;
  applyHostSize(host, props.opticalSize);
  mountBrandSvg(host, buildBrandSvg(props, path));
}

export const brandIconRuntime = {
  registerBrandIcon,
  clampOpticalSize,
  resolveBrandPath,
  resolveIconPath,
  computeStrokeWidth,
  buildBrandSvg,
  syncBrandIconHost,
  resolveVariant,
  resolveWeight,
  resolveGrade,
} as const;
