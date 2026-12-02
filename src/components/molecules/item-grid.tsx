import React, { type ReactElement } from 'react';
import { Box } from 'styled-system/jsx';
import { DEFAULT_LOCALE } from '../../i18n/locales';
import { resolveA11yString, type A11yStringKey } from '../../i18n/strings';
import {
  itemGridState,
  type ItemGridEntry,
  type ItemGridProps,
  type ItemGridShellCtx as ShellCtx,
} from '../../theme/item-grid-state';
import {
  ItemGridHeader,
  type ItemGridHeaderProps,
} from '../atoms/item-grid-header';
import { LazySentinel, type LazySentinelProps } from '../atoms/lazy-sentinel';
import {
  LoadingSkeleton,
  type LoadingSkeletonProps,
  type LoadingSkeletonVariant,
} from '../atoms/loading-skeleton';

export {
  ItemGridHeader,
  LazySentinel,
  LoadingSkeleton,
  type ItemGridHeaderProps,
  type LazySentinelProps,
  type LoadingSkeletonProps,
  type LoadingSkeletonVariant,
};

const lbl = (p: ItemGridProps, k: A11yStringKey): string =>
  resolveA11yString(p.locale ?? DEFAULT_LOCALE, k);
const rootCls = (c?: string) => (c ? `ig ${c}` : 'ig');
const rootAria = (p: ItemGridProps) => p.ariaLabel ?? lbl(p, 'itemGridLabel');
const rootTid = (p: ItemGridProps) => p.dataTestId ?? 'item-grid';

const renderCell = (e: ItemGridEntry, idx: number, elev: number) => (
  <Box
    key={e.id}
    className="ig_cell"
    role="listitem"
    aria-label={e.label}
    data-index={String(idx)}
    data-elevation={String(elev)}
    data-testid={`item-grid-cell-${e.id}`}
  >
    {e.content}
  </Box>
);

const renderMoreSlot = (p: ItemGridProps, ctx: ShellCtx) =>
  !ctx.collapsed && itemGridState.canLoadMore(p) ? (
    <LazySentinel
      onLoadMore={ctx.triggerMore}
      locale={p.locale}
      marginPx={ctx.cfg.threshold}
    />
  ) : null;

const renderViewport = (p: ItemGridProps, ctx: ShellCtx) => (
  <Box className="ig_collapse" aria-hidden={ctx.collapsed ? 'true' : undefined}>
    <Box
      id={itemGridState.resolveViewportId(p)}
      className="ig_viewport"
      tabIndex={ctx.collapsed ? -1 : 0}
      onScroll={ctx.onScroll}
      data-testid="item-grid-viewport"
    >
      <Box className="ig_grid" role="list" aria-busy={ctx.skelIds.length > 0}>
        {p.items.map((item, idx) => renderCell(item, idx, ctx.cfg.elevation))}
        {ctx.skelIds.map((id) => (
          <LoadingSkeleton
            key={id}
            variant="card"
            elevation={ctx.cfg.elevation}
          />
        ))}
      </Box>
      {renderMoreSlot(p, ctx)}
    </Box>
  </Box>
);

const renderHeader = (p: ItemGridProps, ctx: ShellCtx) =>
  itemGridState.hasHeader(p, ctx.cfg) ? (
    <ItemGridHeader
      title={p.title}
      count={p.items.length}
      orientation={ctx.orientation}
      collapsed={ctx.collapsed}
      collapsible={ctx.cfg.collapsible}
      allowOrientationToggle={ctx.cfg.allowOrientationToggle}
      viewportId={itemGridState.resolveViewportId(p)}
      locale={p.locale}
      onToggleCollapse={ctx.onToggleCollapse}
      onToggleOrientation={ctx.onToggleOrientation}
    />
  ) : null;

const renderShell = (p: ItemGridProps, ctx: ShellCtx) => (
  <Box
    id={p.id}
    className={rootCls(p.className)}
    role="region"
    aria-label={rootAria(p)}
    data-orientation={ctx.orientation}
    data-tracks={String(ctx.cfg.tracks)}
    data-collapsed={String(ctx.collapsed)}
    data-elevation={String(ctx.cfg.elevation)}
    data-spacing={ctx.cfg.spacing}
    data-loading={String(ctx.skelIds.length > 0)}
    data-testid={rootTid(p)}
  >
    {renderHeader(p, ctx)}
    {renderViewport(p, ctx)}
    {ctx.skelIds.length > 0 ? (
      <Box
        className="ig_sr_status"
        role="status"
        aria-live="polite"
        data-testid="item-grid-status"
      >
        {lbl(p, 'itemGridLoading')}
      </Box>
    ) : null}
  </Box>
);

export function ItemGrid(props: ItemGridProps): ReactElement {
  const cfg = itemGridState.resolveConfig(props);
  const [col, setCol] = React.useState(Boolean(props.defaultCollapsed));
  const [ori, setOri] = React.useState(cfg.orientation);
  const collapsed = props.collapsed ?? col;
  const orientation = props.allowOrientationToggle ? ori : cfg.orientation;
  const skelIds = itemGridState.buildSkeletonIds(
    itemGridState.resolveSkeletonCount(props, cfg.tracks)
  );
  const handlers = itemGridState.createHandlers(
    props,
    { collapsed, orientation, threshold: cfg.threshold },
    { setCol, setOri }
  );
  return renderShell(props, {
    cfg,
    orientation,
    collapsed,
    skelIds,
    ...handlers,
  });
}
