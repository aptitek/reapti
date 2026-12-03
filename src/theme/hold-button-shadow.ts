import type { FabSize } from '@m3e/react/fab';

const WIDTHS = { none: 0, thin: 1, medium: 2, thick: 3, heavy: 4 } as const;
const FAB_SIZES = {
  'extra-small': 'small',
  small: 'small',
  medium: 'medium',
  large: 'large',
  'extra-large': 'large',
} as const satisfies Readonly<Record<string, FabSize>>;
const SHAPE_SELECTOR =
  ':host([data-shape="$1"]) .base,:host([data-shape="$1"]) .wrapper';
const SHADOW_BORDER_CSS = `@property --hold-angle{syntax:"<angle>";initial-value:0deg;inherits:false}.elevation,.state-layer,.ripple{display:none!important}.base,.wrapper{box-sizing:border-box!important;position:relative;transition:clip-path 350ms var(--motion-ease),border-radius 350ms var(--motion-ease),background-color var(--motion-fast,150ms) var(--motion-ease)!important}.base{--_hold-r:9999px;overflow:hidden!important;border:0!important;padding:var(--hold-border-width,3px)!important;outline:none!important;border-radius:var(--_hold-r)!important;background:transparent!important}:host([data-mode="fab"][data-shape="rounded"]) .base{--_hold-r:var(--_hold-fab-radius,var(--radius-lg))}.base::before{--hold-angle:0deg;content:"";position:absolute;top:50%;left:50%;width:max(220%,220px);aspect-ratio:1/1;transform:translate(-50%,-50%);pointer-events:none;background-image:conic-gradient(from 0deg,var(--hold-border-color,var(--theme-secondary)) var(--hold-angle,0deg),var(--_hold-rest,transparent) 0deg);transition:--hold-angle var(--hold-retract-duration,350ms) cubic-bezier(0.34,1.3,0.64,1)!important}:host(:not([data-shape="rounded"])) .base{--_hold-r:0px;border-radius:0!important}:host([data-holding="true"]) .base::before{--hold-angle:360deg;transition:--hold-angle var(--hold-duration,1000ms) linear!important}:host([data-completed="true"]) .base::before{--hold-angle:360deg}.wrapper{z-index:1;width:100%;height:100%;margin:0!important;min-width:0!important;min-height:0!important;border-radius:max(0px,calc(var(--_hold-r) - var(--hold-border-width,3px)))!important;background-color:var(--_hold-bg,var(--theme-primary))}`;

export type HoldButtonBorderWidth = keyof typeof WIDTHS | number;
export type HoldButtonMode = 'button' | 'fab';

export type HoldButtonBase = {
  readonly hasAttribute: (name: string) => boolean;
  readonly setAttribute: (name: string, value: string) => void;
  readonly insertAdjacentHTML: (position: InsertPosition, html: string) => void;
};

export type HoldButtonHost = {
  readonly getAttribute: (attrName: string) => string | null;
  readonly shadowRoot: {
    readonly querySelector: (selector: string) => HoldButtonBase | null;
  } | null;
  readonly setAttribute: (attrName: string, attrValue: string) => void;
  readonly updateComplete: Promise<boolean>;
  readonly style: { readonly setProperty: (prop: string, val: string) => void };
};

export type HoldButtonEvent = {
  readonly key?: string;
  readonly repeat?: boolean;
  readonly button?: number;
  readonly currentTarget?: HoldButtonHost | null;
  readonly preventDefault?: () => void;
};

type HoldConfig = {
  readonly shape?: string;
  readonly targetShape?: string;
  readonly holdingTime?: number;
  readonly retractDuration?: number;
  readonly borderWidth?: HoldButtonBorderWidth;
  readonly borderColor?: string;
  readonly disabled?: boolean;
  readonly onHoldComplete?: () => void;
  readonly onBriefPress?: () => void;
};

type MaybeHost = HoldButtonHost | null | undefined;
const TIMERS = new WeakMap<HoldButtonHost, ReturnType<typeof setTimeout>>();
const REGISTERED = new Set<string>();

const getCssRegisterProperty = () =>
  typeof globalThis.CSS?.registerProperty === 'function'
    ? globalThis.CSS.registerProperty
    : null;

function ensureHoldAngleProperty(): void {
  const reg = REGISTERED.has('--hold-angle') ? null : getCssRegisterProperty();
  if (!reg) return;
  REGISTERED.add('--hold-angle');
  reg({
    name: '--hold-angle',
    syntax: '<angle>',
    inherits: false,
    initialValue: '0deg',
  });
}

export const resolveHoldBorderPx = (width?: HoldButtonBorderWidth): number =>
  typeof width === 'number' ? Math.max(0, width) : WIDTHS[width ?? 'thick'];

export const resolveHoldFabSize = (size?: keyof typeof FAB_SIZES): FabSize =>
  FAB_SIZES[size ?? 'medium'];

function buildShapeStyleTag(): string {
  const shapeCtor = globalThis.customElements?.get('m3e-shape');
  const styles = [
    Reflect.get(Object(Reflect.get(Object(shapeCtor), 'styles')), 1),
  ].flat();
  const shapeCss = styles
    .join('')
    .replaceAll(/:host\(\[name="([^"]+)"\]\) \.wrapper/g, SHAPE_SELECTOR);
  return `<style data-hold-border="true">${SHADOW_BORDER_CSS}${shapeCss}</style>`;
}

export function syncHoldButtonShadowBase(
  base: HoldButtonBase | null | undefined
): void {
  if (!base || base.hasAttribute('data-hold-border')) return;
  base.setAttribute('data-hold-border', 'true');
  base.insertAdjacentHTML('afterbegin', buildShapeStyleTag());
}

const shapeOf = (shape?: string, fallback = 'rounded') => shape ?? fallback;
const holdMs = (p: HoldConfig) => p.holdingTime ?? 1000;
const retractMs = (p: HoldConfig) => p.retractDuration ?? 350;
const borderColorOf = (p: HoldConfig) =>
  p.borderColor ?? 'var(--theme-secondary)';
const baseOf = (host: HoldButtonHost) =>
  host.shadowRoot?.querySelector('.base');
const isHoldKey = (e: HoldButtonEvent) =>
  !e.repeat && (e.key === 'Enter' || e.key === ' ');

function initHoldHost(host: HoldButtonHost | null, p: HoldConfig): void {
  if (!host) return;
  ensureHoldAngleProperty();
  host.style.setProperty('--hold-duration', `${holdMs(p)}ms`);
  host.style.setProperty('--hold-retract-duration', `${retractMs(p)}ms`);
  host.style.setProperty(
    '--hold-border-width',
    `${resolveHoldBorderPx(p.borderWidth)}px`
  );
  host.style.setProperty('--hold-border-color', borderColorOf(p));
  syncHoldButtonShadowBase(baseOf(host));
  void host.updateComplete.then(() => syncHoldButtonShadowBase(baseOf(host)));
}

function completeHold(host: HoldButtonHost, p: HoldConfig): void {
  host.setAttribute('data-holding', 'false');
  host.setAttribute('data-completed', 'true');
  p.onHoldComplete?.();
}

function startHold(host: MaybeHost, p: HoldConfig): void {
  if (!host || p.disabled) return;
  clearTimeout(TIMERS.get(host));
  host.setAttribute('data-shape', shapeOf(p.targetShape, p.shape));
  host.setAttribute('data-holding', 'true');
  host.setAttribute('data-completed', 'false');
  TIMERS.set(
    host,
    setTimeout(() => completeHold(host, p), holdMs(p))
  );
}

function cancelHold(host: MaybeHost, p: HoldConfig): MaybeHost {
  if (host?.getAttribute('data-holding') !== 'true') return null;
  clearTimeout(TIMERS.get(host));
  host.setAttribute('data-holding', 'false');
  host.setAttribute('data-shape', shapeOf(p.shape));
  return host;
}

function releaseHold(host: MaybeHost, p: HoldConfig): void {
  const active = cancelHold(host, p);
  if (!active) return;
  active.setAttribute('data-shaking', 'true');
  setTimeout(() => active.setAttribute('data-shaking', 'false'), 400);
  p.onBriefPress?.();
}

function handleHoldKey(
  p: HoldConfig,
  e: HoldButtonEvent,
  action: typeof startHold
): void {
  if (!isHoldKey(e)) return;
  e.preventDefault?.();
  action(e.currentTarget, p);
}

const handlePointerDown = (e: HoldButtonEvent, p: HoldConfig) =>
  void (!e.button && startHold(e.currentTarget, p));

export const createHoldBindings = (p: HoldConfig) => ({
  bindHost: (el: HoldButtonHost | null) => initHoldHost(el, p),
  onPointerDown: (e: HoldButtonEvent) => handlePointerDown(e, p),
  onPointerUp: (e: HoldButtonEvent) => releaseHold(e.currentTarget, p),
  onPointerLeave: (e: HoldButtonEvent) => cancelHold(e.currentTarget, p),
  onPointerCancel: (e: HoldButtonEvent) => cancelHold(e.currentTarget, p),
  onKeyDown: (e: HoldButtonEvent) => handleHoldKey(p, e, startHold),
  onKeyUp: (e: HoldButtonEvent) => handleHoldKey(p, e, releaseHold),
});
