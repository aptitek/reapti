import { domUtils } from './dom-utils';
import {
  resolveFlipCardFinish,
  type FlipCardClickEvent,
  type FlipCardElevation,
  type FlipCardFinish,
  type FlipCardHost,
  type FlipCardKeyEvent,
  type FlipCardPointerEvent,
  type FlipCardProps,
  type FlipCardRect,
  type FlipCardSize,
} from './flip-card-finish';

export type {
  FlipCardClickEvent,
  FlipCardElevation,
  FlipCardFinish,
  FlipCardHost,
  FlipCardKeyEvent,
  FlipCardPointerEvent,
  FlipCardProps,
  FlipCardRect,
  FlipCardSize,
};

type MaybeHost = FlipCardHost | null | undefined;
const resolveFinishFlags = resolveFlipCardFinish;

const INTERACTIVE_SEL =
  "input, textarea, select, button, a, [role='button'], [data-no-flip]";
const ACTIVATION_KEYS = new Set(['Enter', ' ']);
const clampHalf = (v: number): number => Math.max(-0.5, Math.min(0.5, v));
const round1 = (v: number): number => Math.round(v * 10) / 10;
const round2 = (v: number): number => Math.round(v * 100) / 100;
const isOn = (v?: boolean): boolean => v !== false;
const allOn = (flags: readonly boolean[]): boolean => flags.every(Boolean);
function resolveCardFlags(p: FlipCardProps) {
  const isInteractive = isOn(p.interactive);
  const tiltStrength = Math.max(0, p.tiltStrength ?? 1);
  const canTilt = allOn([isInteractive, tiltStrength > 0]);
  const canFlip = allOn([
    isInteractive,
    isOn(p.flipOnClick),
    Boolean(p.backContent),
  ]);
  return {
    isInteractive,
    canFlip,
    canTilt,
    tiltStrength,
    showSheen: allOn([isOn(p.showSheen), canTilt]),
  };
}
const formatMaskValue = (raw: string): string =>
  raw.includes('url(') || raw.includes('-gradient') ? raw : `url("${raw}")`;
function calculateOpticalState(
  point: readonly [number, number],
  rect: FlipCardRect,
  tiltStrength: number
) {
  const nx = clampHalf((point[0] - rect.left) / Math.max(1, rect.width) - 0.5);
  const ny = clampHalf((point[1] - rect.top) / Math.max(1, rect.height) - 0.5);
  const maxAngle = 15 * tiltStrength;
  return {
    rotateX: round2(-ny * 2 * maxAngle),
    rotateY: round2(nx * 2 * maxAngle),
    mouseX: round1((nx + 0.5) * 100),
    mouseY: round1((ny + 0.5) * 100),
    sheenX: round1((0.5 - nx) * 100),
    sheenY: round1((0.5 - ny) * 100),
    foilX: round1(50 + nx * 76),
    foilY: round1(50 + ny * 76),
    intensity: round2(Math.min(1, Math.hypot(nx, ny) * 2)),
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
const toDomEl = (t: unknown): Element | null =>
  typeof globalThis.Element !== 'undefined' && t instanceof globalThis.Element
    ? t
    : null;
const applyOpticalVars = (
  host: FlipCardHost | null | undefined,
  opt: FlipCardOpticalState,
  hovering: boolean
): void => {
  if (!host?.style) return;
  const st = host.style;
  Object.entries({
    '--flip-card-rotate-x': `${opt.rotateX.toFixed(2)}deg`,
    '--flip-card-rotate-y': `${opt.rotateY.toFixed(2)}deg`,
    '--mouse-x': `${opt.mouseX}%`,
    '--mouse-y': `${opt.mouseY}%`,
    '--sheen-x': `${opt.sheenX}%`,
    '--sheen-y': `${opt.sheenY}%`,
    '--holo-foil-x': `${opt.foilX}%`,
    '--holo-foil-y': `${opt.foilY}%`,
    '--holo-intensity': String(opt.intensity),
  }).forEach(([k, v]) => st.setProperty(k, v));
  setAttr(host, 'data-hovering', String(hovering));
};
type CardStyle = NonNullable<FlipCardHost['style']>;
const clearVar = (st: CardStyle, k: string) => st.removeProperty?.(k);
const setVar = (h: FlipCardHost, k: string, v: string) =>
  h.style?.setProperty(k, v);
const findFace = (h: FlipCardHost, sel: string) =>
  h.querySelector ? h.querySelector(sel) : null;
const syncMaskVar = (st: CardStyle, prop: string, val?: string) =>
  val ? st.setProperty(prop, formatMaskValue(val)) : clearVar(st, prop);
const toggleFace = (h: FlipCardHost, sel: string, away: boolean) =>
  findFace(h, sel)?.classList?.toggle('is-facing-away', away);
function applyFlipDom(
  host: FlipCardHost,
  opt: { readonly flipped: boolean; readonly canFlip: boolean }
) {
  setAttr(host, 'data-flipped', String(opt.flipped));
  if (opt.canFlip) setAttr(host, 'aria-expanded', String(opt.flipped));
  setVar(host, '--flip-card-flip-angle', opt.flipped ? '180deg' : '0deg');
  toggleFace(host, '.flip_card_front', opt.flipped);
  toggleFace(host, '.flip_card_back', !opt.flipped);
}
const syncPositive = (
  st: CardStyle,
  prop: string,
  val: readonly [number | undefined, string]
) =>
  (val[0] ?? 0) > 0
    ? st.setProperty(prop, `${val[0]}${val[1]}`)
    : clearVar(st, prop);
const syncRatio = (st: CardStyle, r?: string | number) => {
  if (r !== undefined) st.setProperty('--flip-card-ratio', String(r));
};
const resolveRatio = (p: FlipCardProps) => p.aspectRatio ?? p.ratio;
function syncCardHost(
  host: FlipCardHost | null,
  p: FlipCardProps,
  flipped: boolean
) {
  if (!host?.style) return;
  applyFlipDom(host, { flipped, canFlip: resolveCardFlags(p).canFlip });
  syncRatio(host.style, resolveRatio(p));
  syncMaskVar(host.style, '--holo-mask-image', p.holoMaskImage);
  syncMaskVar(host.style, '--holo-mask-image-back', p.holoMaskImageBack);
  syncPositive(host.style, '--flip-shine-width', [p.shineBorderWidth, 'px']);
  syncPositive(host.style, '--flip-shine-duration', [p.shineDuration, 's']);
}
function isInteractiveTarget(target: unknown, host: MaybeHost): boolean {
  const el = toDomEl(target);
  if (!el) return false;
  const matched = el.closest(INTERACTIVE_SEL);
  return Boolean(matched && matched !== host);
}
const readFlippedAttr = (h?: FlipCardHost | null): string | null =>
  h?.getAttribute ? h.getAttribute('data-flipped') : null;
const readCurrentFlipped = (p: FlipCardProps, h: MaybeHost): boolean => {
  if (p.isFlipped !== undefined) return p.isFlipped;
  const attr = readFlippedAttr(h);
  return attr === null ? Boolean(p.defaultFlipped) : attr === 'true';
};
const syncUncontrolled = (p: FlipCardProps, h: MaybeHost, next: boolean) => {
  if (p.isFlipped === undefined && h)
    applyFlipDom(h, { flipped: next, canFlip: true });
};
function toggleFlip(p: FlipCardProps, host: MaybeHost) {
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
  if (!ACTIVATION_KEYS.has(ev.key)) return;
  ev.preventDefault?.();
  toggleFlip(p, ev.currentTarget);
};
function handlePointerMove(p: FlipCardProps, ev: FlipCardPointerEvent) {
  const flags = resolveCardFlags(p);
  const rect = domUtils.readCachedRect(ev.currentTarget);
  if (!flags.canTilt || !rect) return;
  applyOpticalVars(
    ev.currentTarget,
    calculateOpticalState([ev.clientX, ev.clientY], rect, flags.tiltStrength),
    true
  );
}
const handlePointerLeave = (p: FlipCardProps, host: MaybeHost): void => {
  domUtils.clearCachedRect(host);
  if (resolveCardFlags(p).canTilt) applyOpticalVars(host, REST_OPTICAL, false);
};
export const flipCardMotion = {
  resolveCardFlags,
  resolveFinishFlags,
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
