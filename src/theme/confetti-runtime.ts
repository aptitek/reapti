import { confettiPhysics, DEFAULT_CONFETTI_COLORS } from './confetti-physics';
import type * as Cp from './confetti-physics';
import { domUtils } from './dom-utils';
export type ConfettiButtonClickEvent = Readonly<{
  currentTarget?: EventTarget | object | null;
}>;
export type ConfettiInstance = Cp.ConfettiRef &
  Readonly<{
    resize: (width: number, height: number) => void;
    getParticleCount: () => number;
    renderStep: () => void;
    destroy: () => void;
  }>;
type Slot = Readonly<{
  particles: readonly Cp.ConfettiParticle[];
  size: Cp.ConfettiSize;
  colors: readonly string[];
  defaults: Cp.ConfettiOptions;
  globalOptions: Cp.ConfettiGlobalOptions;
}>;
type Driver = Readonly<{
  canvas: Cp.ConfettiCanvasHost;
  ctx: Cp.ConfettiContext2D;
  get: () => Slot;
  put: (next: Slot) => void;
  raf: Map<'id', number>;
  onIdle?: () => void;
}>;
type MountConfig = Readonly<{
  options?: Cp.ConfettiOptions;
  globalOptions?: Cp.ConfettiGlobalOptions;
  onIdle?: () => void;
  ref?: Cp.ConfettiRefProp;
  manualstart?: boolean;
}>;
const INSTANCES = new WeakMap<object, ConfettiInstance>();
const isReducedMotion = () =>
  typeof globalThis.matchMedia === 'function' &&
  globalThis.matchMedia('(prefers-reduced-motion: reduce)').matches;
const readWin = () =>
  typeof globalThis.window === 'object' ? globalThis.window : null;
const readCtx = (c: Cp.ConfettiCanvasHost) =>
  c.getContext ? c.getContext('2d') : null;
const pickDim = (a: number | undefined, b: number | undefined, fb: number) =>
  Math.max(1, a || b || fb);
const readRect = (ev: ConfettiButtonClickEvent) => {
  const raw = domUtils.call(ev.currentTarget, 'getBoundingClientRect');
  if (typeof raw !== 'object' || raw === null) return undefined;
  const n = (k: string) => domUtils.num(raw, k);
  return { x: n('left') + n('width') * 0.5, y: n('top') + n('height') * 0.5 };
};
const applySize = (
  c: Cp.ConfettiCanvasHost,
  ctx: Cp.ConfettiContext2D,
  size: Cp.ConfettiSize
): Cp.ConfettiSize => {
  const w = Math.max(1, Math.round(size.width));
  const h = Math.max(1, Math.round(size.height));
  Reflect.set(c, 'width', w);
  Reflect.set(c, 'height', h);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  return { width: w, height: h };
};
const sampleColors = (target: unknown) => {
  const readVar = domUtils.readCssVars(target);
  return readVar
    ? confettiPhysics.resolveThemeColors(readVar)
    : DEFAULT_CONFETTI_COLORS;
};
const stopRaf = (raf: Map<'id', number>) => {
  const id = raf.get('id');
  if (id !== undefined) domUtils.cancelTick(id);
  raf.delete('id');
};
const scheduleFrame = (d: Driver): void =>
  void d.raf.set(
    'id',
    domUtils.requestTick(() => runFrame(d))
  );
const stepAndDraw = (d: Driver): number => {
  const cur = d.get();
  const next = confettiPhysics.stepParticles(
    cur.particles,
    cur.size.height + 40
  );
  d.put({ ...cur, particles: next });
  confettiPhysics.drawFrame(d.ctx, cur.size, next);
  return next.length;
};
const advanceFrame = (d: Driver): void =>
  stepAndDraw(d) === 0 ? (stopRaf(d.raf), d.onIdle?.()) : scheduleFrame(d);
const runFrame = (d: Driver): void =>
  globalThis.document?.hidden ? scheduleFrame(d) : advanceFrame(d);
const motionDisabled = (o: Cp.ConfettiOptions, g: Cp.ConfettiGlobalOptions) =>
  o.disableForReducedMotion ?? g.disableForReducedMotion ?? true;
const isSkipped = (o: Cp.ConfettiOptions, g: Cp.ConfettiGlobalOptions) =>
  motionDisabled(o, g) && isReducedMotion();
const startLoop = (d: Driver, count: number) => {
  if (count > 0 && !d.raf.has('id')) scheduleFrame(d);
};
const fireBurst = (d: Driver, override?: Cp.ConfettiOptions): void => {
  const cur = d.get();
  const merged: Cp.ConfettiOptions = { ...cur.defaults, ...override };
  if (isSkipped(merged, cur.globalOptions)) return;
  const spawned = confettiPhysics.spawnBurst(
    confettiPhysics.resolveOptions(merged, cur.colors),
    cur.size
  );
  d.put({ ...cur, particles: [...cur.particles, ...spawned].slice(-140) });
  confettiPhysics.drawFrame(d.ctx, cur.size, d.get().particles);
  startLoop(d, spawned.length);
};
const resetDriver = (d: Driver): void => {
  stopRaf(d.raf);
  d.put({ ...d.get(), particles: [] });
  confettiPhysics.drawFrame(d.ctx, d.get().size, []);
};
const watchResize = (d: Driver): (() => void) => {
  if (d.get().globalOptions.resize === false) return () => undefined;
  const target = d.canvas.parentElement ?? domUtils.asElement(d.canvas);
  return domUtils.watchResize(target, (width, height) =>
    d.put({ ...d.get(), size: applySize(d.canvas, d.ctx, { width, height }) })
  );
};

const makeDriver = (
  canvas: Cp.ConfettiCanvasHost,
  ctx: Cp.ConfettiContext2D,
  init: MountConfig
): Driver => {
  const size = applySize(canvas, ctx, {
    width: pickDim(canvas.clientWidth, canvas.width, 300),
    height: pickDim(canvas.clientHeight, canvas.height, 150),
  });
  const slot: Slot = {
    particles: [],
    size,
    colors: sampleColors(canvas),
    defaults: init.options ?? {},
    globalOptions: init.globalOptions ?? { resize: true, useWorker: false },
  };
  const state = new Set<Slot>([slot]);
  return {
    canvas,
    ctx,
    get: () => [...state][0],
    put: (next) => void (state.clear(), state.add(next)),
    raf: new Map<'id', number>(),
    onIdle: init.onIdle,
  };
};
const createInstance = (
  canvas: Cp.ConfettiCanvasHost,
  init: MountConfig = {}
): ConfettiInstance | null => {
  const ctx = readCtx(canvas);
  if (!ctx) return null;
  const d = makeDriver(canvas, ctx, init);
  const unResize = watchResize(d);
  const unTheme = domUtils.watchTheme(() =>
    d.put({ ...d.get(), colors: sampleColors(canvas) })
  );
  return {
    fire: (o) => fireBurst(d, o),
    reset: () => resetDriver(d),
    resize: (width, height) =>
      d.put({ ...d.get(), size: applySize(canvas, ctx, { width, height }) }),
    getParticleCount: () => d.get().particles.length,
    renderStep: () => runFrame(d),
    destroy: () => (resetDriver(d), unResize(), unTheme()),
  };
};
const assignRef = (
  ref: Cp.ConfettiRefProp | undefined,
  v: Cp.ConfettiRef | null
) => {
  if (!ref) return;
  if (typeof ref === 'function') return ref(v);
  Reflect.set(ref, 'current', v);
};
const bindMounted = (
  c: Cp.ConfettiCanvasHost,
  inst: ConfettiInstance,
  cfg: MountConfig
) => {
  INSTANCES.set(c, inst);
  assignRef(cfg.ref, { fire: inst.fire, reset: inst.reset });
  if (!cfg.manualstart) inst.fire(cfg.options);
  return () => (INSTANCES.delete(c), assignRef(cfg.ref, null), inst.destroy());
};
const mountCanvas = (c: Cp.ConfettiCanvasHost | null, cfg: MountConfig) => {
  if (!c) return undefined;
  const inst = createInstance(c, cfg);
  return inst ? bindMounted(c, inst, cfg) : undefined;
};
const getInstance = (host: object | null | undefined) =>
  host ? INSTANCES.get(host) : undefined;
const computeButtonOrigin = (ev: ConfettiButtonClickEvent) => {
  const pt = readRect(ev);
  const win = readWin();
  if (!pt || !win) return undefined;
  return {
    x: domUtils.clamp(pt.x / Math.max(1, win.innerWidth), 0, 1),
    y: domUtils.clamp(pt.y / Math.max(1, win.innerHeight), 0, 1),
  };
};
const spawnOverlay = (zIndex: number): HTMLCanvasElement => {
  const c = globalThis.document.createElement('canvas');
  c.setAttribute('class', 'confetti_overlay_canvas');
  c.setAttribute('aria-hidden', 'true');
  Reflect.set(c.style, 'zIndex', String(zIndex));
  globalThis.document.body.appendChild(c);
  return c;
};
const finishEmpty = (inst: ConfettiInstance, cleanup: () => void) => {
  if (inst.getParticleCount() > 0) return;
  inst.destroy();
  cleanup();
};
const launchOverlay = (
  c: HTMLCanvasElement,
  o?: Cp.ConfettiOptions,
  g?: Cp.ConfettiGlobalOptions
): ConfettiInstance | null => {
  const cleanup = () => c.remove();
  const inst = createInstance(c, {
    options: o,
    globalOptions: g,
    onIdle: cleanup,
  });
  if (!inst) return (cleanup(), null);
  inst.fire(o);
  finishEmpty(inst, cleanup);
  return inst;
};
const readZ = (o?: Cp.ConfettiOptions) => o?.zIndex ?? 9999;
const fireOverlay = (
  options?: Cp.ConfettiOptions,
  globalOptions?: Cp.ConfettiGlobalOptions
) =>
  typeof globalThis.document === 'undefined'
    ? null
    : launchOverlay(spawnOverlay(readZ(options)), options, globalOptions);
export const confettiRuntime = {
  createInstance,
  mountCanvas,
  getInstance,
  computeButtonOrigin,
  fireOverlay,
} as const;
