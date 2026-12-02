import type { ReactNode } from 'react';
import { domUtils } from './dom-utils';

export type ItemGridOrientation = 'vertical' | 'horizontal';
export type ItemGridElevation = 0 | 1 | 2 | 3;
export type ItemGridSpacing = 'sm' | 'md' | 'lg';

export type ItemGridEntry = {
  readonly id: string;
  readonly content: ReactNode;
  readonly label?: string;
};

export type ItemGridProps = {
  readonly id?: string;
  readonly items: readonly ItemGridEntry[];
  readonly orientation?: ItemGridOrientation;
  readonly tracks?: number;
  readonly collapsed?: boolean;
  readonly defaultCollapsed?: boolean;
  readonly collapsible?: boolean;
  readonly allowOrientationToggle?: boolean;
  readonly title?: string;
  readonly elevation?: ItemGridElevation;
  readonly spacing?: ItemGridSpacing;
  readonly loading?: boolean;
  readonly hasMore?: boolean;
  readonly skeletonCount?: number;
  readonly loadThreshold?: number;
  readonly locale?: string;
  readonly ariaLabel?: string;
  readonly className?: string;
  readonly dataTestId?: string;
  readonly onLoadMore?: () => void;
  readonly onCollapsedChange?: (collapsed: boolean) => void;
  readonly onOrientationChange?: (orientation: ItemGridOrientation) => void;
};

export type ItemGridConfig = {
  readonly orientation: ItemGridOrientation;
  readonly tracks: number;
  readonly elevation: ItemGridElevation;
  readonly spacing: ItemGridSpacing;
  readonly collapsible: boolean;
  readonly allowOrientationToggle: boolean;
  readonly threshold: number;
};

const { num, asElement, closest, clamp } = domUtils;

const clampTracks = (tracks?: number): number =>
  clamp(Math.floor(tracks ?? 3), 1, 12);

const clampSkeletonCount = (count: number): number =>
  clamp(Math.floor(count), 1, 24);

const resolveRawSkeletonCount = (p: ItemGridProps, fallback: number): number =>
  clampSkeletonCount(p.skeletonCount ?? fallback);

const resolveSkeletonCount = (p: ItemGridProps, tracks: number): number => {
  if (p.items.length === 0) return resolveRawSkeletonCount(p, tracks * 2);
  return p.loading ? resolveRawSkeletonCount(p, tracks) : 0;
};

const resolveVisual = (p: ItemGridProps) => ({
  orientation: p.orientation ?? 'vertical',
  tracks: clampTracks(p.tracks),
  elevation: p.elevation ?? 1,
});

const resolveBehavior = (p: ItemGridProps) => ({
  collapsible: p.collapsible ?? true,
  allowOrientationToggle: p.allowOrientationToggle ?? false,
});

const resolveConfig = (p: ItemGridProps): ItemGridConfig => ({
  ...resolveVisual(p),
  ...resolveBehavior(p),
  spacing: p.spacing ?? 'md',
  threshold: Math.max(0, Math.floor(p.loadThreshold ?? 120)),
});

const AXIS_KEYS = {
  vertical: { pos: 'scrollTop', view: 'clientHeight', total: 'scrollHeight' },
  horizontal: { pos: 'scrollLeft', view: 'clientWidth', total: 'scrollWidth' },
} as const;

const isNearScrollEnd = (
  el: unknown,
  orientation: ItemGridOrientation,
  threshold: number
): boolean => {
  const keys = AXIS_KEYS[orientation];
  const total = num(el, keys.total);
  return (
    total > 0 && num(el, keys.pos) + num(el, keys.view) >= total - threshold
  );
};

const observeSentinel = (
  node: unknown,
  onReach: () => void,
  marginPx: number
): (() => void) | undefined => {
  const el = asElement(node);
  const Io = globalThis.IntersectionObserver;
  if (!el || typeof Io !== 'function') return undefined;
  const root = asElement(closest(el, '.ig_viewport'));
  const obs = new Io(
    (entries) => {
      if (entries.some((e) => e.isIntersecting)) onReach();
    },
    { root, rootMargin: `${marginPx}px` }
  );
  obs.observe(el);
  return () => obs.disconnect();
};

const buildSkeletonIds = (count: number): readonly string[] =>
  Array.from({ length: count }, (_, idx) => `sk-${idx}`);

const toggleOrientation = (
  current: ItemGridOrientation
): ItemGridOrientation => (current === 'vertical' ? 'horizontal' : 'vertical');

const canLoadMore = (p: ItemGridProps): boolean =>
  Boolean(p.hasMore && !p.loading && p.onLoadMore);

const hasHeader = (p: ItemGridProps, cfg: ItemGridConfig): boolean =>
  Boolean(p.title || cfg.collapsible || cfg.allowOrientationToggle);

const resolveViewportId = (p: ItemGridProps): string =>
  `${p.id ?? p.dataTestId ?? 'item-grid'}-viewport`;

export type ItemGridShellCtx = {
  readonly cfg: ItemGridConfig;
  readonly orientation: ItemGridOrientation;
  readonly collapsed: boolean;
  readonly skelIds: readonly string[];
  readonly onToggleCollapse: () => void;
  readonly onToggleOrientation: () => void;
  readonly onScroll: (e: { readonly currentTarget: unknown }) => void;
  readonly sentinelRef: (node: HTMLDivElement | null) => (() => void) | void;
  readonly triggerMore: () => void;
};

const createToggleHandlers = (
  p: ItemGridProps,
  state: {
    readonly collapsed: boolean;
    readonly orientation: ItemGridOrientation;
  },
  setters: {
    readonly setCol: (v: boolean) => void;
    readonly setOri: (v: ItemGridOrientation) => void;
  }
) => ({
  onToggleCollapse: () => {
    setters.setCol(!state.collapsed);
    p.onCollapsedChange?.(!state.collapsed);
  },
  onToggleOrientation: () => {
    const next = toggleOrientation(state.orientation);
    setters.setOri(next);
    p.onOrientationChange?.(next);
  },
});

const createHandlers = (
  p: ItemGridProps,
  state: {
    readonly collapsed: boolean;
    readonly orientation: ItemGridOrientation;
    readonly threshold: number;
  },
  setters: {
    readonly setCol: (v: boolean) => void;
    readonly setOri: (v: ItemGridOrientation) => void;
  }
) => {
  const triggerMore = () => (canLoadMore(p) ? p.onLoadMore?.() : undefined);
  return {
    ...createToggleHandlers(p, state, setters),
    triggerMore,
    onScroll: (e: { readonly currentTarget: unknown }) =>
      isNearScrollEnd(e.currentTarget, state.orientation, state.threshold)
        ? triggerMore()
        : undefined,
    sentinelRef: (node: HTMLDivElement | null) =>
      observeSentinel(node, triggerMore, state.threshold),
  };
};

export const itemGridState = {
  clampTracks,
  resolveSkeletonCount,
  resolveConfig,
  isNearScrollEnd,
  observeSentinel,
  buildSkeletonIds,
  toggleOrientation,
  canLoadMore,
  hasHeader,
  resolveViewportId,
  createHandlers,
};
