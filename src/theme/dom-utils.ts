import { scalarMath } from '../lib/math/scalar.ts';

const prop = (obj: unknown, key: PropertyKey): unknown =>
  typeof obj === 'object' && obj !== null ? Reflect.get(obj, key) : null;

const num = (obj: unknown, key: PropertyKey): number => {
  const v = prop(obj, key);
  return typeof v === 'number' ? v : 0;
};

const call = (obj: unknown, key: string, arg?: unknown): unknown => {
  const fn = prop(obj, key);
  return typeof fn === 'function' ? fn.call(obj, arg) : null;
};

const closest = (target: unknown, selector: string): unknown =>
  call(target, 'closest', selector);

const clamp = scalarMath.clamp;

const pad2 = (value: number): string =>
  scalarMath.pad2(Math.max(0, Math.floor(value)));

const asElement = (node: unknown): Element | null =>
  typeof globalThis.Element !== 'undefined' &&
  node instanceof globalThis.Element
    ? node
    : null;

const getDocRoot = (): Element | null =>
  typeof globalThis.document === 'undefined'
    ? null
    : globalThis.document.documentElement;

const hasComputedStyle = (): boolean =>
  typeof globalThis.getComputedStyle === 'function';

const styleTarget = (node: unknown): Element | null =>
  asElement(node) ?? getDocRoot();

const readCssVars = (node: unknown): ((name: string) => string) | undefined => {
  if (!hasComputedStyle()) return undefined;
  const el = styleTarget(node);
  if (!el) return undefined;
  const style = globalThis.getComputedStyle(el);
  return (name: string) => style.getPropertyValue(name);
};

const requestTick = (cb: (now: number) => void): number =>
  typeof globalThis.requestAnimationFrame === 'function'
    ? globalThis.requestAnimationFrame(cb)
    : Number(setTimeout(() => cb(performance.now()), 16));

const cancelTick = (id: number): void => {
  if (typeof globalThis.cancelAnimationFrame === 'function') {
    return globalThis.cancelAnimationFrame(id);
  }
  clearTimeout(id);
};

const watchResize = (
  target: Element | null,
  onResize: (width: number, height: number) => void
): (() => void) => {
  const Ro = globalThis.ResizeObserver;
  if (!target || typeof Ro !== 'function') return () => undefined;
  const obs = new Ro((entries) =>
    entries.forEach((e) => onResize(e.contentRect.width, e.contentRect.height))
  );
  obs.observe(target);
  return () => obs.disconnect();
};

const watchTheme = (onTheme: () => void): (() => void) => {
  const docRoot = getDocRoot();
  const Mo = globalThis.MutationObserver;
  if (!docRoot || typeof Mo !== 'function') return () => undefined;
  const obs = new Mo(() => onTheme());
  obs.observe(docRoot, {
    attributes: true,
    attributeFilter: ['data-theme', 'data-color-mode', 'style'],
  });
  return () => obs.disconnect();
};

const watchVisibility = (
  target: Element | null,
  onChange: (visible: boolean) => void
): (() => void) => {
  const Io = globalThis.IntersectionObserver;
  if (!target || typeof Io !== 'function') return () => undefined;
  const obs = new Io(
    (entries) => entries.forEach((e) => onChange(e.isIntersecting)),
    { threshold: 0.01 }
  );
  obs.observe(target);
  return () => obs.disconnect();
};

type DomRectLike = Readonly<
  Record<'left' | 'top' | 'width' | 'height', number>
>;
const RECT_CACHE = new WeakMap<object, DomRectLike>();

const measureRect = (host: {
  readonly getBoundingClientRect?: () => DomRectLike;
}): DomRectLike | undefined => {
  if (!host.getBoundingClientRect) return undefined;
  const fresh = host.getBoundingClientRect();
  RECT_CACHE.set(host, fresh);
  return fresh;
};

const readCachedRect = (
  host:
    { readonly getBoundingClientRect?: () => DomRectLike } | null | undefined
): DomRectLike | undefined =>
  host ? (RECT_CACHE.get(host) ?? measureRect(host)) : undefined;

const clearCachedRect = (host: object | null | undefined): void => {
  RECT_CACHE.delete(Object(host));
};

export const domUtils = {
  prop,
  num,
  call,
  closest,
  clamp,
  pad2,
  asElement,
  getDocRoot,
  readCssVars,
  requestTick,
  cancelTick,
  watchResize,
  watchTheme,
  watchVisibility,
  readCachedRect,
  clearCachedRect,
};
