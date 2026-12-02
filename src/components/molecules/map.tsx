import { M3eButton } from '@m3e/react/button';
import { M3eIcon } from '@m3e/react/icon';
import type { ReactElement, ReactNode } from 'react';
import { Box } from 'styled-system/jsx';
import { DEFAULT_LOCALE } from '../../i18n/locales';
import { resolveA11yString, type A11yStringKey } from '../../i18n/strings';
import { itemGridState } from '../../theme/item-grid-state';
import { mapRuntime } from '../../theme/map-runtime';
import { mapState, type MapProps } from '../../theme/map-state';
import { PaperFold } from '../atoms/paper-fold';
import { LoadingSkeleton } from '../atoms/loading-skeleton';
import { MapPin } from '../atoms/map-pin';

export type { MapProps };

type Resolved = ReturnType<typeof mapState.resolveState>;

const label = (p: MapProps, k: A11yStringKey): string =>
  resolveA11yString(p.locale ?? DEFAULT_LOCALE, k);

const renderPin = (p: MapProps, st: Resolved): ReactElement | null => {
  if (!st.showPin) return null;
  return (
    <Box
      className="map_pin_anchor"
      data-testid="map-pin-anchor"
      aria-hidden="true"
    >
      <MapPin
        label={p.pinLabel}
        color={p.pinColor}
        groundEffects="both"
        locale={p.locale}
      />
    </Box>
  );
};

const renderControls = (st: Resolved, p: MapProps): ReactElement | null => {
  if (!st.showControls || st.disableWebGL) return null;
  return (
    <Box className="map_controls" data-testid="map-controls">
      {mapState.MAP_CONTROLS.map((c) => (
        <M3eButton
          key={c.action}
          variant="tonal"
          className={c.cls}
          aria-label={label(p, c.key)}
          data-testid={`map-${c.action}`}
          onClick={(e) => mapRuntime.runAction(e.currentTarget, c.action)}
        >
          <M3eIcon name={c.icon} aria-hidden="true" />
        </M3eButton>
      ))}
    </Box>
  );
};

const renderFallback = (st: Resolved, p: MapProps): ReactElement => (
  <Box className="map_fallback" data-testid="map-fallback">
    <Box className="map_lyon_bg" aria-hidden="true" />
    {renderPin(p, st)}
  </Box>
);

const renderCanvas = (st: Resolved, p: MapProps): ReactElement => (
  <Box className="map_stage" data-testid="map-stage">
    <Box
      className="map_canvas_host"
      data-testid="map-canvas-host"
      ref={(el) =>
        mapRuntime.mountHost(el, st, { onFoldChange: p.onFoldChange })
      }
    />
    {renderPin(p, st)}
  </Box>
);

const accAria = (p: MapProps): string =>
  p.pinLabel ? `${p.pinLabel} — ${rootAria(p)}` : rootAria(p);

const wrapFoldable = (
  st: Resolved,
  p: MapProps,
  content: ReactNode
): ReactElement => {
  if (!st.foldable) return <Box className="map_stage">{content}</Box>;
  return (
    <PaperFold
      mode="mesh"
      forceFallback={st.disableWebGL}
      folds={2}
      defaultFolded={st.startsFolded}
      ariaLabel={accAria(p)}
      locale={p.locale}
      dataTestId="map-paper-fold"
      onToggle={(folded) => p.onFoldChange?.(folded)}
    >
      {content}
    </PaperFold>
  );
};

const setDimVar = (el: HTMLElement, name: string, raw?: string | number) => {
  const val = mapState.formatDim(raw);
  if (val) el.style.setProperty(name, val);
};

const applyRootSize = (el: HTMLElement | null, p: MapProps): void => {
  if (!el) return;
  setDimVar(el, '--map-width', p.width);
  setDimVar(el, '--map-height', p.height);
};

const rootClass = (cls?: string): string =>
  cls ? `map_root ${cls}` : 'map_root';
const rootAria = (p: MapProps): string => p.ariaLabel ?? label(p, 'mapLabel');
const renderCoords = (st: Resolved) =>
  st.disableWebGL ? (
    <Box className="map_coords_badge">
      {mapState.formatCoords(st.lat, st.lon)}
    </Box>
  ) : null;

const lazyRef = (p: MapProps) =>
  p.lazy
    ? (el: HTMLElement | null) =>
        itemGridState.observeSentinel(el, () => p.onLazyLoad?.(), 160)
    : undefined;

const renderLazySkeleton = (p: MapProps) => (
  <Box className="map_stage" ref={lazyRef(p)}>
    <LoadingSkeleton variant="map" dataTestId="map-skeleton" />
  </Box>
);

const isMapBusy = (p: MapProps): boolean => Boolean(p.loading || p.lazy);
const rootTid = (p: MapProps): string => p.dataTestId ?? 'map-3d';

const renderMapPrimary = (st: Resolved, p: MapProps, busy: boolean) => {
  if (busy) return renderLazySkeleton(p);
  const view = st.disableWebGL ? renderFallback(st, p) : renderCanvas(st, p);
  return wrapFoldable(st, p, view);
};

export function Map3D(props: MapProps): ReactElement {
  const st = mapState.resolveState(props);
  const busy = isMapBusy(props);
  return (
    <Box
      id={props.id}
      ref={(el) => applyRootSize(el, props)}
      className={rootClass(props.className)}
      role="region"
      aria-label={rootAria(props)}
      aria-busy={busy}
      data-folded={String(st.startsFolded)}
      data-3d={String(st.enable3dBuildings)}
      data-testid={rootTid(props)}
    >
      {renderMapPrimary(st, props, busy)}
      {busy ? null : renderCoords(st)}
      {busy ? null : renderControls(st, props)}
    </Box>
  );
}
