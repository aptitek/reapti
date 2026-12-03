import type { ReactNode } from 'react';

export type FlipCardElevation = 0 | 1 | 2 | 3 | 4 | 5;
export type FlipCardRect = Readonly<
  Record<'left' | 'top' | 'width' | 'height', number>
>;
export type FlipCardHost = Readonly<{
  getBoundingClientRect?: () => FlipCardRect;
  getAttribute?: (name: string) => string | null;
  setAttribute?: (name: string, value: string) => void;
  querySelector?: (sel: string) => Readonly<{
    classList?: Readonly<{ toggle: (t: string, f?: boolean) => boolean }>;
  }> | null;
  style?: Readonly<{
    setProperty: (name: string, value: string) => void;
    removeProperty?: (name: string) => string;
  }>;
}>;
export type FlipCardPointerEvent = Readonly<{
  clientX: number;
  clientY: number;
  currentTarget?: FlipCardHost | null;
}>;
export type FlipCardClickEvent = Readonly<{
  target?: unknown;
  currentTarget?: FlipCardHost | null;
}>;
export type FlipCardKeyEvent = Readonly<{
  key: string;
  preventDefault?: () => void;
  currentTarget?: FlipCardHost | null;
}>;

export interface FlipCardProps {
  readonly frontContent: ReactNode;
  readonly backContent?: ReactNode;
  readonly isFlipped?: boolean;
  readonly defaultFlipped?: boolean;
  readonly onFlip?: (isFlipped: boolean) => void;
  readonly ratio?: string | number;
  readonly tiltStrength?: number;
  readonly interactive?: boolean;
  readonly flipOnClick?: boolean;
  readonly showHolo?: boolean;
  readonly holoMaskImage?: string;
  readonly showHoloBack?: boolean;
  readonly holoMaskImageBack?: string;
  readonly showSheen?: boolean;
  readonly shineBorder?: boolean;
  readonly shineBorderWidth?: number;
  readonly shineDuration?: number;
  readonly isTransparent?: boolean;
  readonly elevation?: FlipCardElevation;
  readonly ariaLabel?: string;
  readonly locale?: string;
  readonly id?: string;
  readonly className?: string;
  readonly dataTestId?: string;
}

const INTERACTIVE_SEL =
  "input, textarea, select, button, a, [role='button'], [data-no-flip]";
const clampHalf = (v: number): number => Math.max(-0.5, Math.min(0.5, v));
const round1 = (v: number): number => Math.round(v * 10) / 10;
const round2 = (v: number): number => Math.round(v * 100) / 100;
const resolveTilt = (v?: number): number => Math.max(0, v ?? 1);
const isEnabled = (v?: boolean): boolean => v !== false;
const both = (a: boolean, b: boolean): boolean => a && b;

function resolveCardFlags(p: FlipCardProps) {
  const isInteractive = isEnabled(p.interactive);
  const tiltStrength = resolveTilt(p.tiltStrength);
  const canTilt = both(isInteractive, tiltStrength > 0);
  const canFlip = both(
    both(isInteractive, isEnabled(p.flipOnClick)),
    Boolean(p.backContent)
  );
  return {
    isInteractive,
    canFlip,
    canTilt,
    tiltStrength,
    showSheen: both(isEnabled(p.showSheen), canTilt),
  };
}

const formatMaskValue = (raw: string): string =>
  raw.includes('url(') || raw.includes('-gradient') ? raw : `url("${raw}")`;

function calculateOpticalState(
  point: readonly [number, number],
  rect: FlipCardRect,
  tiltStrength: number
) {
  const normX = clampHalf(
    (point[0] - rect.left) / Math.max(1, rect.width) - 0.5
  );
  const normY = clampHalf(
    (point[1] - rect.top) / Math.max(1, rect.height) - 0.5
  );
  const maxAngle = 15 * tiltStrength;
  return {
    rotateX: round2(-normY * 2 * maxAngle),
    rotateY: round2(normX * 2 * maxAngle),
    mouseX: round1((normX + 0.5) * 100),
    mouseY: round1((normY + 0.5) * 100),
    sheenX: round1((0.5 - normX) * 100),
    sheenY: round1((0.5 - normY) * 100),
    foilX: round1(50 + normX * 76),
    foilY: round1(50 + normY * 76),
    intensity: round2(Math.min(1, Math.hypot(normX, normY) * 2)),
  };
}

export type FlipCardOpticalState = ReturnType<typeof calculateOpticalState>;

const REST_OPTICAL = calculateOpticalState(
  [50, 50],
  { left: 0, top: 0, width: 100, height: 100 },
  1
);

const setAttr = (h: FlipCardHost, k: string, v: string) =>
  h.setAttribute?.(k, v);
const setVar = (h: FlipCardHost, k: string, v: string) =>
  h.style?.setProperty(k, v);
const findFace = (h: FlipCardHost, sel: string) =>
  h.querySelector ? h.querySelector(sel) : null;
const flipAngleOf = (flipped: boolean): string => (flipped ? '180deg' : '0deg');
const toDomEl = (t: unknown): Element | null =>
  typeof globalThis.Element !== 'undefined' && t instanceof globalThis.Element
    ? t
    : null;
const isActivationKey = (k: string): boolean => k === 'Enter' || k === ' ';
const readRect = (ev: FlipCardPointerEvent): FlipCardRect | undefined =>
  ev.currentTarget?.getBoundingClientRect?.();

function applyOpticalVars(
  host: FlipCardHost | null | undefined,
  opt: FlipCardOpticalState,
  hovering: boolean
): void {
  if (!host?.style) return;
  const pairs: ReadonlyArray<readonly [string, string]> = [
    ['--flip-card-rotate-x', `${opt.rotateX.toFixed(2)}deg`],
    ['--flip-card-rotate-y', `${opt.rotateY.toFixed(2)}deg`],
    ['--mouse-x', `${opt.mouseX}%`],
    ['--mouse-y', `${opt.mouseY}%`],
    ['--sheen-x', `${opt.sheenX}%`],
    ['--sheen-y', `${opt.sheenY}%`],
    ['--holo-foil-x', `${opt.foilX}%`],
    ['--holo-foil-y', `${opt.foilY}%`],
    ['--holo-intensity', String(opt.intensity)],
  ];
  pairs.forEach(([k, v]) => setVar(host, k, v));
  setAttr(host, 'data-hovering', String(hovering));
}

type CardStyle = NonNullable<FlipCardHost['style']>;
const removeVar = (st: CardStyle, prop: string) => {
  if (st.removeProperty) st.removeProperty(prop);
};
const syncMaskVar = (st: CardStyle, prop: string, val?: string) =>
  val ? st.setProperty(prop, formatMaskValue(val)) : removeVar(st, prop);
const toggleFace = (h: FlipCardHost, sel: string, away: boolean) =>
  findFace(h, sel)?.classList?.toggle('is-facing-away', away);
function applyFlipDom(host: FlipCardHost, flipped: boolean, canFlip: boolean) {
  setAttr(host, 'data-flipped', String(flipped));
  if (canFlip) setAttr(host, 'aria-expanded', String(flipped));
  setVar(host, '--flip-card-flip-angle', flipAngleOf(flipped));
  toggleFace(host, '.flip_card_front', flipped);
  toggleFace(host, '.flip_card_back', !flipped);
}
const syncRatio = (st: CardStyle, r?: string | number) => {
  if (r !== undefined) st.setProperty('--flip-card-ratio', String(r));
};
const syncPositive = (
  st: CardStyle,
  prop: string,
  val: readonly [number | undefined, string]
) =>
  val[0] !== undefined && val[0] > 0
    ? st.setProperty(prop, `${val[0]}${val[1]}`)
    : removeVar(st, prop);
function syncCardHost(
  host: FlipCardHost | null,
  p: FlipCardProps,
  flipped: boolean
) {
  if (!host?.style) return;
  applyFlipDom(host, flipped, resolveCardFlags(p).canFlip);
  syncRatio(host.style, p.ratio);
  syncMaskVar(host.style, '--holo-mask-image', p.holoMaskImage);
  syncMaskVar(host.style, '--holo-mask-image-back', p.holoMaskImageBack);
  syncPositive(host.style, '--flip-shine-width', [p.shineBorderWidth, 'px']);
  syncPositive(host.style, '--flip-shine-duration', [p.shineDuration, 's']);
}

function isInteractiveTarget(
  target: unknown,
  host: FlipCardHost | null | undefined
): boolean {
  const el = toDomEl(target);
  if (!el) return false;
  const matched = el.closest(INTERACTIVE_SEL);
  return Boolean(matched && matched !== host);
}

const readAttr = (h: FlipCardHost | null | undefined): string | null =>
  h?.getAttribute ? h.getAttribute('data-flipped') : null;
const readCurrentFlipped = (
  p: FlipCardProps,
  h: FlipCardHost | null | undefined
): boolean => {
  if (p.isFlipped !== undefined) return p.isFlipped;
  const attr = readAttr(h);
  return attr === null ? Boolean(p.defaultFlipped) : attr === 'true';
};
const syncUncontrolled = (
  p: FlipCardProps,
  h: FlipCardHost | null | undefined,
  next: boolean
) => {
  if (p.isFlipped === undefined && h) applyFlipDom(h, next, true);
};
function toggleFlip(p: FlipCardProps, host: FlipCardHost | null | undefined) {
  if (!resolveCardFlags(p).canFlip) return;
  const next = !readCurrentFlipped(p, host);
  syncUncontrolled(p, host, next);
  p.onFlip?.(next);
}
const handleClick = (p: FlipCardProps, ev: FlipCardClickEvent): void => {
  if (!isInteractiveTarget(ev.target, ev.currentTarget))
    toggleFlip(p, ev.currentTarget);
};
const handleKeyDown = (p: FlipCardProps, ev: FlipCardKeyEvent): void => {
  if (!isActivationKey(ev.key)) return;
  ev.preventDefault?.();
  toggleFlip(p, ev.currentTarget);
};
function handlePointerMove(p: FlipCardProps, ev: FlipCardPointerEvent) {
  const flags = resolveCardFlags(p);
  const rect = readRect(ev);
  if (!flags.canTilt || !rect) return;
  applyOpticalVars(
    ev.currentTarget,
    calculateOpticalState([ev.clientX, ev.clientY], rect, flags.tiltStrength),
    true
  );
}
const handlePointerLeave = (
  p: FlipCardProps,
  host: FlipCardHost | null | undefined
): void => {
  if (resolveCardFlags(p).canTilt) applyOpticalVars(host, REST_OPTICAL, false);
};

export const flipCardMotion = {
  resolveCardFlags,
  formatMaskValue,
  calculateOpticalState,
  isInteractiveTarget,
  syncCardHost,
  toggleFlip,
  handleClick,
  handleKeyDown,
  handlePointerMove,
  handlePointerLeave,
} as const;
