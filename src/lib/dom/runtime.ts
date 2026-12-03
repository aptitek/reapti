export type ItemPosition = 'only' | 'first' | 'middle' | 'last';

export interface StateSlot<T> {
  readonly get: () => T;
  readonly set: (next: T) => void;
}

export interface RafDriver {
  readonly schedule: (callback: FrameRequestCallback) => void;
  readonly cancel: () => void;
  readonly isActive: () => boolean;
}

export interface IntersectionOptions {
  readonly rootSelector?: string;
  readonly rootMargin?: string;
}

function createStateSlot<T>(initial: T): StateSlot<T> {
  const store = new Map<'value', T>([['value', initial]]);
  return {
    get: () => {
      const val = store.get('value');
      return val === undefined ? initial : val;
    },
    set: (next: T) => {
      store.set('value', next);
    },
  };
}

function createRafDriver(): RafDriver {
  const active = new Map<'id', number>();
  const cancel = (): void => {
    const id = active.get('id');
    if (id === undefined) return;
    active.delete('id');
    if (typeof cancelAnimationFrame === 'function') cancelAnimationFrame(id);
  };
  const schedule = (callback: FrameRequestCallback): void => {
    cancel();
    if (typeof requestAnimationFrame !== 'function') return;
    active.set(
      'id',
      requestAnimationFrame((ts) => {
        active.delete('id');
        callback(ts);
      })
    );
  };
  return { schedule, cancel, isActive: () => active.has('id') };
}

function isActivationKey(key: string): boolean {
  return key === 'Enter' || key === ' ';
}

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return false;
  if (typeof window.matchMedia !== 'function') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function resolveEdgePosition(index: number, total: number): ItemPosition {
  if (index <= 0) return 'first';
  return index >= total - 1 ? 'last' : 'middle';
}

function resolveItemPosition(index: number, total: number): ItemPosition {
  if (total <= 1) return 'only';
  return resolveEdgePosition(index, total);
}

function resolveObserverRoot(
  el: HTMLElement,
  selector?: string
): Element | null {
  return selector ? el.closest(selector) : null;
}

function createIntersectionHandler(
  onEnter: () => void
): IntersectionObserverCallback {
  return (entries, obs) => {
    if (!entries.some((entry) => entry.isIntersecting)) return;
    obs.disconnect();
    onEnter();
  };
}

function buildObserverInit(
  el: HTMLElement,
  options: IntersectionOptions
): IntersectionObserverInit {
  const root = resolveObserverRoot(el, options.rootSelector);
  return options.rootMargin
    ? { root, rootMargin: options.rootMargin }
    : { root };
}

function startObserver(
  el: HTMLElement,
  onEnter: () => void,
  options: IntersectionOptions
): () => void {
  if (typeof IntersectionObserver !== 'function') return () => undefined;
  const observer = new IntersectionObserver(
    createIntersectionHandler(onEnter),
    buildObserverInit(el, options)
  );
  observer.observe(el);
  return () => observer.disconnect();
}

function observeIntersection(
  el: HTMLElement | null,
  onEnter: () => void,
  options?: IntersectionOptions
): () => void {
  if (!el) return () => undefined;
  return startObserver(el, onEnter, options ?? {});
}

function observeVisibility(
  el: Element | null,
  onChange: (visible: boolean) => void
): () => void {
  if (!el || typeof IntersectionObserver !== 'function') return () => undefined;
  const observer = new IntersectionObserver(
    (entries) => entries.forEach((e) => onChange(e.isIntersecting)),
    { threshold: 0.01 }
  );
  observer.observe(el);
  return () => observer.disconnect();
}

export const runtimeDom = {
  createStateSlot,
  createRafDriver,
  isActivationKey,
  prefersReducedMotion,
  resolveItemPosition,
  observeIntersection,
  observeVisibility,
} as const;
