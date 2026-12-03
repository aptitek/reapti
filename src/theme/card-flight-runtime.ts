type FlightRect = Readonly<{ left: number; top: number }>;

type FlightAnim = Readonly<{
  addEventListener?: (type: string, fn: () => void) => void;
}>;

type FlightHost = Readonly<{
  getBoundingClientRect?: () => Readonly<{
    left: number;
    top: number;
    width: number;
    height: number;
  }>;
  animate?: (
    keyframes: Record<string, string>[],
    options: Readonly<{ duration: number; easing: string }>
  ) => FlightAnim | undefined;
  setAttribute?: (k: string, v: string) => void;
}>;

const DECK_ORIGIN_TTL_MS = 900;
const MIN_SLIDE_PX = 4;
const SLIDE_DURATION_MS = 320;
const SLIDE_EASING = 'cubic-bezier(0.2, 0.9, 0.25, 1)';

const cardRects = new Map<string, FlightRect>();
const deckOrigin = new Map<
  'deck',
  Readonly<{ rect: FlightRect; at: number }>
>();
const mountedHosts = new WeakSet<object>();

const isNonZeroRect = (r: Readonly<{ width: number; height: number }>) =>
  r.width > 0 || r.height > 0;

const readRawRect = (host: FlightHost | null | undefined) =>
  host && host.getBoundingClientRect ? host.getBoundingClientRect() : null;

const readRect = (host: FlightHost | null | undefined): FlightRect | null => {
  const raw = readRawRect(host);
  return raw && isNonZeroRect(raw) ? { left: raw.left, top: raw.top } : null;
};

const prefersReducedMotion = (): boolean =>
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const readRecentDeckOrigin = (): FlightRect | null => {
  const entry = deckOrigin.get('deck');
  if (!entry || Date.now() - entry.at > DECK_ORIGIN_TTL_MS) return null;
  return entry.rect;
};

const setSlideAttr = (host: FlightHost, val: string): void => {
  if (host.setAttribute) host.setAttribute('data-sliding', val);
};

const bindFinish = (host: FlightHost, anim: FlightAnim | undefined): void => {
  if (anim && anim.addEventListener) {
    anim.addEventListener('finish', () => setSlideAttr(host, 'false'));
  }
};

const playSlide = (host: FlightHost, dx: number, dy: number): void => {
  if (prefersReducedMotion() || !host.animate) return;
  setSlideAttr(host, 'true');
  const anim = host.animate(
    [
      { translate: `${Math.round(dx)}px ${Math.round(dy)}px` },
      { translate: '0px 0px' },
    ],
    { duration: SLIDE_DURATION_MS, easing: SLIDE_EASING }
  );
  bindFinish(host, anim);
};

function snapshotCard(
  cardId: string,
  host: FlightHost | null | undefined
): void {
  const rect = readRect(host);
  if (rect) cardRects.set(cardId, rect);
}

function snapshotDeck(host: FlightHost | null | undefined): void {
  const rect = readRect(host);
  if (rect) deckOrigin.set('deck', { rect, at: Date.now() });
}

function animateIfMoved(
  host: FlightHost,
  origin: FlightRect | null,
  next: FlightRect
): void {
  if (!origin) return;
  const dx = origin.left - next.left;
  const dy = origin.top - next.top;
  if (Math.hypot(dx, dy) >= MIN_SLIDE_PX) playSlide(host, dx, dy);
}

function mountAndSlide(cardId: string, host: FlightHost, next: FlightRect) {
  if (mountedHosts.has(host)) {
    cardRects.set(cardId, next);
    return;
  }
  mountedHosts.add(host);
  const origin = cardRects.get(cardId) ?? readRecentDeckOrigin();
  cardRects.set(cardId, next);
  animateIfMoved(host, origin, next);
}

function trackCard(cardId: string, host: FlightHost | null | undefined): void {
  const next = readRect(host);
  if (host && next) mountAndSlide(cardId, host, next);
}

export const cardFlightRuntime = {
  snapshotCard,
  snapshotDeck,
  trackCard,
} as const;
