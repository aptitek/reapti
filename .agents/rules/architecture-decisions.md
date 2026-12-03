# Architectural Decisions & Refactoring Standards (ADRs)

This document records the canonical architectural decisions for `reapti` so every contributor and AI agent applies the same DRY, SRP, and KISS principles consistently.

---

## ADR-001: Panda CSS Fortress (Zero New Raw CSS)

* **Decision**: All new and refactored UI components must be styled exclusively with **Panda CSS** (`styled-system/recipes`, `defineRecipe` / `defineSlotRecipe` in `src/tokens/md3.ts` and `src/tokens/slot-recipes.ts`, `cva()`, `sva()`, `cx()`, and `styled-system/jsx` layout primitives).
* **Enforcement**: `scripts/lint-panda-purity.ts` (`pnpm run lint:panda`) enforces:
  1. **Monotonic Sunset Ratchet** (`LEGACY_RAW_CSS_SUNSET`): adding any new `.css` file under `src/styles/` fails the build, and deleting/migrating a legacy stylesheet requires removing it from the ratchet so legacy CSS only ever shrinks.
  2. **Zero Storybook CSS in Production**: selectors containing `story` (`*_story_*`, `*-story-*`) are banned in `src/styles/**` and `src/tokens/**`. Story layout styles belong inside `*.stories.tsx` via Panda `css()` / layout primitives.
  3. **Zero Direct CSS Imports in Components**: `src/components/**` must never import `.css` files directly.
* **Single Token Namespace**: Converge all component styling on Panda semantic tokens (`bg: 'surfaceContainer'`, `color: 'onSurface'`, `borderRadius: 'large'`, `boxShadow: 'elevation1'`, etc.) and eliminate ad-hoc `--theme-*` vs `--colors-*` drift.
* **Class Composition**: Always use `cx()` from `styled-system/css` instead of hand-rolled `joinClass` / `resolveRootClass` helpers.

---

## ADR-002: Pure `src/lib/` Utility Layer vs Focused `src/theme/`

* **Decision**: `src/theme/**` is reserved exclusively for theme definitions and the theme engine (`theme-engine.ts`, `debug-theme.ts`). All general-purpose, framework-agnostic logic lives in `src/lib/**`:
  * `src/lib/math/` — `scalar.ts` (`clamp`, `lerp`, `easeOutCubic`, `roundTo`, `wrapMod`, `shortestAngleDeg`, `degToRad`, `pad2`), `geometry.ts` (2D points, polar/cartesian, pointer-to-local/normalized, rects), `svg.ts` (`buildArcPath`, `buildSectorPath`, `buildPolylinePath`).
  * `src/lib/i18n/datetime.ts` — Standard `Intl` localization (`Intl.DateTimeFormat`, native `Intl.DurationFormat` for humanized durations, `Intl.RelativeTimeFormat` for relative delays) with **0 kB** bundle overhead.
  * `src/lib/dom/` — `runtime.ts` (`createStateSlot`, `createRafDriver`, `isActivationKey`, `prefersReducedMotion`, `resolveItemPosition`, `observeIntersection`), `shadow.ts` (`upgradeShadowOnce`, `syncOnUpdateComplete`), drag-session utilities.
  * `src/lib/graphics/` — Shared 2D Canvas, 3D spatial, and WebGL lifecycle utilities (`canvas-lifecycle.ts`: DPR measurement, canvas attribute sync, WebGL context/buffer/attribute setup, `WEBGL_lose_context` teardown).
* **Boundary Enforcement**: `src/lib/**` may only import from `src/tokens/`, `src/types/`, and `src/lib/` (enforced by `eslint-plugin-boundaries` and `.dependency-cruiser.cjs` `lib-independence`).

---

## ADR-003: Native `@m3e/react` Primitives First (Zero Redundant Wrappers)

* **Decision**: Never reimplement a component already provided natively by `@m3e/react`.
  * **Removed**: Custom `Accordion` / `AccordionItem` (use `M3eAccordion` + `M3eExpansionPanel` from `@m3e/react/expansion-panel` directly).
  * **Replaced**: `VerticalAppBar` (which destroyed `M3eAppBar` Shadow DOM) → `PillNavRail` built natively on `M3eNavRail` + `M3eNavItem` + `M3eBadge` + Panda `pillNavRail` slot recipe, focused solely on expandable hover pill labels.
* **Semantic Uniformity (Button / IconButton / Chip / Badge)**:
  * **`M3eButton` / `M3eFab`**: Labelled primary/secondary actions (never raw `createElement('button')`).
  * **`M3eIconButton`**: All icon-only actions (`reset`, `prev`/`next`, `close`, `fullscreen`, `collapse`, `loadMore`, field edit/confirm/cancel).
  * **`Chip` / `M3eAssistChip` / `SplitChip`**: Compact interactive tags, filters, and segmented links.
  * **`Badge`**: Pure status/count indicator (`M3eBadge` + `M3eShape`), not a raw `<button>`.

---

## ADR-004: Composable Hierarchies (Cards, Grids, Loading, Media, Gauges)

* **Card Hierarchy**: Atomic stateless `Card` (`M3eCard` + Panda `surfaceCard` recipe with `variant`, `elevation`, `padding`, `toneAccent`) → `CardPlaceholder` → `OpticalDecorator` (unifying `HoloDecorator` + tilt/sheen) → `FlipCard` → `TabletopCard` → Tabletop organisms (`CardDeck`, `CardHand`, `CardDropZone`, `CardGrid`) and domain cards (`ErrorBoundaryView`, `AvatarOverflowCard`, `ScheduleCard`, `TimelineItem`).
* **Generic Grids**: Compose focused primitives (`CollectionHeader`, `GridTrackLayout`, `MonthCalendarGrid`, `DateNavButton`) instead of monolithic data-grids or duplicated CSS track ladders.
* **Loading / Lazy / Skeleton System**: Built on native `M3eSkeleton` + `M3eLoadingIndicator` + `M3eLinearProgressIndicator` / `M3eCircularProgressIndicator`, separating `Skeleton` (visual placeholder), `LoadMoreTrigger` (pagination sentinel), and `LazyPanel` (viewport-gated mount).
* **Media, Fields, Gauges & FX**: Share `MediaSurface` (`Avatar` + `EditableImage`), `FieldErrorAlert` (`EditableTextField` + `EditableImage`), `GaugeFrame` + `GaugeMetric` + `WaveSvg` (4 meter gauges), and `CanvasFxShell` (`Confetti` + `Galaxy`).

---

## ADR-005: Mandatory `mise` Shims, `Taskfile.yml` & File-Size Discipline

* **Mandatory `mise` Shims & `task`**: Always run project tasks through `mise` shims (`$HOME/.local/share/mise/shims`) and `Taskfile.yml` (`task sb`, `task cq`, `task cc`, `task cp`, `task garde`, `task garde:staged`, `task test:unit`, `task test:coverage`, `task test:mutation`, `task test:stories`, `task test:e2e`, `task fmt`, `task codegen:panda`) rather than invoking ad-hoc `node_modules/.bin/*` or raw system binaries.
* **SRP / DRY / KISS File Limits (`clean-code/*`)**: File and function length limits (`clean-code/max-lines: 150`, `clean-code/max-lines-per-function: 28`, `clean-code/complexity: 3`, `clean-code/max-depth: 1`, `clean-code/max-params: 3`) exist to enforce **Single Responsibility (SRP), DRY, and KISS**. Never compress code onto unreadable single lines to stay under a limit — instead, extract cohesive recipes into `src/tokens/slot-recipes.ts`, pure domain helpers into `src/lib/`, lookup tables for branching, and typed parameter objects for multi-arg functions.
