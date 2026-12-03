import type { ReactNode } from 'react';
import { type PaperFoldMode, syncPaperFoldMeshHost } from './paper-fold-mesh';

export type PaperFoldHost = {
  readonly style: { readonly setProperty: (k: string, v: string) => void };
  readonly getAttribute: (name: string) => string | null;
  readonly setAttribute: (name: string, value: string) => void;
};

export type PaperFoldKeyEvent = {
  readonly key: string;
  readonly currentTarget?: PaperFoldHost | null;
  readonly preventDefault: () => void;
};

export type PaperFoldProps = {
  readonly id?: string;
  readonly children?: ReactNode;
  readonly mode?: PaperFoldMode;
  readonly forceFallback?: boolean;
  readonly folds?: number;
  readonly panels?: number;
  readonly isFolded?: boolean;
  readonly defaultFolded?: boolean;
  readonly onToggle?: (isFolded: boolean) => void;
  readonly maxAngle?: number;
  readonly perspective?: number;
  readonly depth?: number;
  readonly radius?: number;
  readonly segments?: number;
  readonly ariaLabel?: string;
  readonly locale?: string;
  readonly dataTestId?: string;
};

function toEvenCount(mult: number, n?: number): number | null {
  const val = n ?? 0;
  if (!(val > 0)) return null;
  const scaled = Math.floor(val) * mult;
  return Math.max(2, scaled + (scaled % 2));
}

function resolvePaperFoldPanelCount(panels?: number, folds?: number): number {
  return toEvenCount(2, folds) ?? toEvenCount(1, panels) ?? 4;
}

function buildPaperFoldPolygon(pts: readonly number[], d: number): string {
  const top = pts.map((x, i) => `${x}% ${(i % 2) * d}%`);
  const bot = pts.map((x, i) => `${x}% ${100 - (i % 2) * d}%`).toReversed();
  return `polygon(${top.concat(bot).join(', ')})`;
}

function applyPaperFoldVars(
  h: PaperFoldHost,
  count: number,
  p: PaperFoldProps
): void {
  const pts = Array.from(
    { length: count + 1 },
    (_, i) => Math.round((i * 10000) / count) / 100
  );
  h.style.setProperty('--paper-fold-panels', String(count));
  h.style.setProperty('--paper-fold-perspective', `${p.perspective ?? 1200}px`);
  h.style.setProperty('--paper-fold-max-angle', `${p.maxAngle ?? 0}deg`);
  h.style.setProperty(
    '--paper-fold-clip-unfolded',
    buildPaperFoldPolygon(pts, 0)
  );
  h.style.setProperty(
    '--paper-fold-clip-folded',
    buildPaperFoldPolygon(pts, 4)
  );
}

function syncPaperFoldRoot(
  el: PaperFoldHost | null,
  count: number,
  p: PaperFoldProps
): void {
  if (!el) return;
  applyPaperFoldVars(el, count, p);
  if (p.isFolded !== undefined) syncPaperFoldMeshHost(el, p.isFolded);
}

function readDomFolded(t?: PaperFoldHost | null, fallback?: boolean): boolean {
  const attr = t?.getAttribute('data-folded');
  return attr ? attr === 'true' : Boolean(fallback);
}

function syncUncontrolledDom(
  opt: Readonly<{ controlled: boolean; next: boolean }>,
  t?: PaperFoldHost | null
): void {
  if (opt.controlled || !t) return;
  t.setAttribute('data-folded', String(opt.next));
  t.setAttribute('aria-expanded', String(!opt.next));
  syncPaperFoldMeshHost(t, opt.next);
}

function scheduleUnfoldResize(nextFolded: boolean): void {
  if (nextFolded || typeof window === 'undefined') return;
  setTimeout(() => window.dispatchEvent(new Event('resize')), 600);
}

function handlePaperFoldToggle(
  p: PaperFoldProps,
  t?: PaperFoldHost | null
): boolean {
  const next = !(p.isFolded ?? readDomFolded(t, p.defaultFolded));
  syncUncontrolledDom({ controlled: p.isFolded !== undefined, next }, t);
  p.onToggle?.(next);
  scheduleUnfoldResize(next);
  return next;
}

function handlePaperFoldKeyDown(
  p: PaperFoldProps,
  event: PaperFoldKeyEvent
): void {
  if (event.key !== 'Enter' && event.key !== ' ') return;
  event.preventDefault();
  handlePaperFoldToggle(p, event.currentTarget);
}

const numStr = (val: number | undefined, fallback: number): string =>
  String(val ?? fallback);

function resolveMeshCanvasAttrs(
  spec: { readonly isFolded: boolean; readonly count: number },
  p: PaperFoldProps
) {
  const segments = numStr(p.segments, 64);
  return {
    key: `mesh-${spec.count}-${segments}`,
    folded: String(spec.isFolded),
    folds: String(spec.count / 2),
    depth: numStr(p.depth, 0.42),
    radius: numStr(p.radius, 0.05),
    segments,
  };
}

export const paperFoldSpatial = {
  resolvePanelCount: resolvePaperFoldPanelCount,
  resolveCanvasAttrs: resolveMeshCanvasAttrs,
  syncRoot: syncPaperFoldRoot,
  handleToggle: handlePaperFoldToggle,
  handleKeyDown: handlePaperFoldKeyDown,
} as const;
