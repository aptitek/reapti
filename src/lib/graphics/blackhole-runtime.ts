import { runtimeDom, type RafDriver, type StateSlot } from '../dom/runtime.ts';
import {
  blackholeObservers,
  type BlackholeDriverState,
} from './blackhole-observers.ts';
import { blackholeRenderer } from './blackhole-renderer.ts';
import {
  blackholeSimulation,
  type BlackholeConfig,
} from './blackhole-simulation.ts';

export interface BlackholeCanvasHost {
  readonly parentElement?: Element | null;
  readonly closest?: (selector: string) => Element | null;
  readonly getContext?: (id: '2d') => CanvasRenderingContext2D | null;
  readonly getBoundingClientRect: () => DOMRect;
  readonly setAttribute: (name: string, value: string) => void;
}

export interface BlackholeInstance {
  readonly updateConfig: (cfg: BlackholeConfig) => void;
  readonly renderFrame: (timeSec: number) => void;
  readonly destroy: () => void;
}

interface DriverContext {
  readonly ctx: CanvasRenderingContext2D;
  readonly state: StateSlot<BlackholeDriverState>;
  readonly raf: RafDriver;
}

const INSTANCES = new WeakMap<object, BlackholeInstance>();
const DEFAULT_CFG = blackholeSimulation.resolveBlackholeConfig({});
const STATIC_TIME_SEC = 1.6;

function drawToCanvas(driver: DriverContext, timeSec: number): void {
  const cur = driver.state.get();
  const m = cur.metrics;
  driver.ctx.save();
  driver.ctx.setTransform(m.dpr, 0, 0, m.dpr, 0, 0);
  blackholeRenderer.renderBlackholeFrame(driver.ctx, {
    width: m.cssWidth,
    height: m.cssHeight,
    timeSec,
    size: cur.cfg.size,
    field: cur.field,
    palette: cur.palette,
  });
  driver.ctx.restore();
}

const shouldFreeze = (cur: BlackholeDriverState): boolean =>
  !cur.visible || cur.cfg.disableAnimation || runtimeDom.prefersReducedMotion();

function syncLoop(driver: DriverContext): void {
  driver.raf.cancel();
  if (shouldFreeze(driver.state.get())) return;
  const tick = (nowMs: number): void => {
    const cur = driver.state.get();
    const sec = (nowMs - cur.startMs) * 0.001 + STATIC_TIME_SEC;
    if (!globalThis.document?.hidden) {
      driver.state.set({ ...cur, lastSec: sec });
      drawToCanvas(driver, sec);
    }
    driver.raf.schedule(tick);
  };
  driver.raf.schedule(tick);
}

function updateDriverConfig(
  driver: DriverContext,
  nextCfg: BlackholeConfig
): void {
  const cur = driver.state.get();
  const rebuild =
    cur.cfg.size !== nextCfg.size || cur.cfg.seed !== nextCfg.seed;
  const field = rebuild
    ? blackholeSimulation.createBlackholeField(
        nextCfg.size,
        cur.palette,
        nextCfg.seed
      )
    : cur.field;
  driver.state.set({ ...cur, cfg: nextCfg, field });
  drawToCanvas(driver, cur.lastSec);
  syncLoop(driver);
}

const wireObservers = (canvas: BlackholeCanvasHost, driver: DriverContext) =>
  blackholeObservers.bindBlackholeObservers(canvas, {
    onResize: (metrics) => (
      driver.state.set({ ...driver.state.get(), metrics }),
      drawToCanvas(driver, driver.state.get().lastSec)
    ),
    onVisibility: (visible) => (
      driver.state.set({ ...driver.state.get(), visible }),
      syncLoop(driver)
    ),
  });

function createDriver(
  canvas: BlackholeCanvasHost,
  ctx: CanvasRenderingContext2D,
  cfg: BlackholeConfig
): BlackholeInstance {
  const state = runtimeDom.createStateSlot(
    blackholeObservers.buildInitialState(canvas, cfg, STATIC_TIME_SEC)
  );
  const driver: DriverContext = {
    ctx,
    state,
    raf: runtimeDom.createRafDriver(),
  };
  const stopObs = wireObservers(canvas, driver);
  drawToCanvas(driver, STATIC_TIME_SEC);
  syncLoop(driver);
  return {
    updateConfig: (next) => updateDriverConfig(driver, next),
    renderFrame: (sec) => (
      state.set({ ...state.get(), lastSec: sec }),
      drawToCanvas(driver, sec)
    ),
    destroy: () => (driver.raf.cancel(), stopObs()),
  };
}

const dropKey = (key: object | null): void => {
  if (key) INSTANCES.delete(key);
};

function registerInstance(
  canvas: BlackholeCanvasHost,
  inst: BlackholeInstance
): () => void {
  const root = blackholeObservers.resolveBlackholeRoot(canvas);
  INSTANCES.set(canvas, inst);
  if (root) INSTANCES.set(root, inst);
  return () => (dropKey(canvas), dropKey(root), inst.destroy());
}

const mountWithCfg = (canvas: BlackholeCanvasHost, cfg: BlackholeConfig) => {
  const ctx = canvas.getContext ? canvas.getContext('2d') : null;
  return ctx
    ? registerInstance(canvas, createDriver(canvas, ctx, cfg))
    : undefined;
};

const mount = (canvas: BlackholeCanvasHost | null, cfg?: BlackholeConfig) =>
  canvas ? mountWithCfg(canvas, cfg ?? DEFAULT_CFG) : undefined;

export const blackholeRuntime = {
  mount,
  mountCanvas: (c: BlackholeCanvasHost | null) => mount(c, DEFAULT_CFG),
  syncRoot: (h: object | null | undefined, cfg: BlackholeConfig): void =>
    h ? INSTANCES.get(h)?.updateConfig(cfg) : undefined,
  getInstance: (h: object | null | undefined) =>
    h ? INSTANCES.get(h) : undefined,
} as const;
