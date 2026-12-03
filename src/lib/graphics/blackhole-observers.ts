import { runtimeDom } from '../dom/runtime.ts';
import { canvasGraphics, type CanvasMetrics } from './canvas-lifecycle.ts';
import {
  blackholeSimulation,
  type BlackholeConfig,
  type BlackholeField,
  type BlackholePalette,
} from './blackhole-simulation.ts';

export interface BlackholeDriverState {
  readonly cfg: BlackholeConfig;
  readonly palette: BlackholePalette;
  readonly field: BlackholeField;
  readonly metrics: CanvasMetrics;
  readonly startMs: number;
  readonly lastSec: number;
  readonly visible: boolean;
}

export interface BlackholeObserverHost {
  readonly parentElement?: Element | null;
  readonly closest?: (selector: string) => Element | null;
  readonly getBoundingClientRect: () => DOMRect;
  readonly setAttribute: (name: string, value: string) => void;
}

const closestBack = (c: BlackholeObserverHost): Element | null =>
  c.closest ? c.closest('[data-blackhole-card-back="true"]') : null;

const resolveBlackholeRoot = (c: BlackholeObserverHost): Element | null =>
  closestBack(c) ?? c.parentElement ?? null;

const asDomElement = (host: BlackholeObserverHost): Element | null =>
  typeof Element === 'function' && host instanceof Element ? host : null;

function readElementPalette(canvas: BlackholeObserverHost): BlackholePalette {
  const el = asDomElement(canvas);
  if (!el || typeof globalThis.getComputedStyle !== 'function') {
    return blackholeSimulation.DEFAULT_BLACKHOLE_PALETTE;
  }
  const style = globalThis.getComputedStyle(el);
  return blackholeSimulation.resolveBlackholePalette((n) =>
    style.getPropertyValue(n)
  );
}

function measureAndSyncCanvas(canvas: BlackholeObserverHost): CanvasMetrics {
  const m = canvasGraphics.measureCanvas(canvas, 1.5);
  canvasGraphics.syncCanvasAttrs(canvas, m.pixelWidth, m.pixelHeight);
  return m;
}

function watchCanvasResize(
  target: Element | null,
  onResize: () => void
): () => void {
  if (!target || typeof ResizeObserver !== 'function') return () => undefined;
  const observer = new ResizeObserver(() => onResize());
  observer.observe(target);
  return () => observer.disconnect();
}

function bindBlackholeObservers(
  canvas: BlackholeObserverHost,
  handlers: {
    readonly onResize: (metrics: CanvasMetrics) => void;
    readonly onVisibility: (visible: boolean) => void;
  }
): () => void {
  const target = canvas.parentElement ?? asDomElement(canvas);
  const stopResize = watchCanvasResize(target, () =>
    handlers.onResize(measureAndSyncCanvas(canvas))
  );
  const stopVis = runtimeDom.observeVisibility(target, handlers.onVisibility);
  return () => (stopResize(), stopVis());
}

function buildInitialState(
  canvas: BlackholeObserverHost,
  cfg: BlackholeConfig,
  staticTimeSec: number
): BlackholeDriverState {
  const palette = readElementPalette(canvas);
  return {
    cfg,
    palette,
    field: blackholeSimulation.createBlackholeField(
      cfg.size,
      palette,
      cfg.seed
    ),
    metrics: measureAndSyncCanvas(canvas),
    startMs: performance.now(),
    lastSec: staticTimeSec,
    visible: true,
  };
}

export const blackholeObservers = {
  readElementPalette,
  measureAndSyncCanvas,
  bindBlackholeObservers,
  resolveBlackholeRoot,
  buildInitialState,
} as const;
