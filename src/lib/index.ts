export {
  runtimeDom,
  type IntersectionOptions,
  type ItemPosition,
  type RafDriver,
  type StateSlot,
} from './dom/runtime.ts';
export {
  shadowDom,
  type LitUpdateHost,
  type ShadowInsertMode,
  type ShadowPatchTarget,
  type ShadowUpgradeSpec,
} from './dom/shadow.ts';
export {
  blackholeBackdrop,
  type BlackholeViewport,
  type StarDrawSpec,
} from './graphics/blackhole-backdrop.ts';
export {
  blackholeHorizon,
  type AccretionRibbonSpec,
} from './graphics/blackhole-horizon.ts';
export { drawAccretionRibbons } from './graphics/blackhole-ribbons.ts';
export {
  blackholeObservers,
  type BlackholeDriverState,
  type BlackholeObserverHost,
} from './graphics/blackhole-observers.ts';
export { blackholePalette } from './graphics/blackhole-palette.ts';
export {
  blackholeRenderer,
  type BlackholeFrameInput,
} from './graphics/blackhole-renderer.ts';
export {
  blackholeRuntime,
  type BlackholeCanvasHost,
  type BlackholeInstance,
} from './graphics/blackhole-runtime.ts';
export {
  BLACKHOLE_DISK_ASPECT,
  BLACKHOLE_HORIZON_RADIUS,
  BLACKHOLE_TILT_RAD,
  DEFAULT_BLACKHOLE_PALETTE,
  DEFAULT_BLACKHOLE_SEED,
  blackholeSimulation,
  type BlackholeConfig,
  type BlackholeDust,
  type BlackholeField,
  type BlackholePalette,
  type BlackholeStar,
} from './graphics/blackhole-simulation.ts';
export {
  canvasGraphics,
  type CanvasMetrics,
  type GlAttribSpec,
} from './graphics/canvas-lifecycle.ts';
export {
  dateTimeFormat,
  type ClockFormatOptions,
  type DurationDisplayStyle,
  type SupportedLocaleTag,
} from './i18n/datetime.ts';
export {
  geometryMath,
  type BoxRect,
  type Point2D,
  type PolarOrigin,
} from './math/geometry.ts';
export { scalarMath } from './math/scalar.ts';
export { svgMath, type ArcSpan } from './math/svg.ts';
export {
  selectionState,
  type ActiveIndexOptions,
  type IdentifiableItem,
} from './state/selection.ts';
