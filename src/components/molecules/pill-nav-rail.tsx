import { M3eBadge } from '@m3e/react/badge';
import { M3eIcon } from '@m3e/react/icon';
import { M3eNavItem } from '@m3e/react/nav-bar';
import { M3eNavRail } from '@m3e/react/nav-rail';
import { Fragment, type ReactElement, type ReactNode } from 'react';
import { cx } from 'styled-system/css';
import { Box } from 'styled-system/jsx';
import { pillNavRail } from 'styled-system/recipes';
import { resolveA11yString } from '../../i18n/strings';
import { selectionState } from '../../lib/state/selection';
import type {
  PillNavRailItem,
  PillNavRailProps,
} from '../../tokens/ui-recipes';

export type {
  PillNavRailItem,
  PillNavRailMode,
  PillNavRailProps,
  PillNavRailSection,
  PillNavRailSide,
} from '../../tokens/ui-recipes';

type RailStyles = ReturnType<typeof pillNavRail>;
type IndexedItem = { readonly item: PillNavRailItem; readonly idx: number };

interface EntryCtx {
  readonly props: PillNavRailProps;
  readonly styles: RailStyles;
  readonly testId: string;
  readonly active: number;
  readonly isCompact: boolean;
}

const renderIcon = (item: PillNavRailItem, sel: boolean) => {
  const name = selectionState.pickActiveOption(
    sel,
    item.selectedIcon,
    item.icon
  );
  return name ? <M3eIcon slot="icon" name={name} data-icon={name} /> : null;
};

const renderBadge = (badge?: string | number) =>
  badge !== undefined ? <M3eBadge>{String(badge)}</M3eBadge> : null;

const renderPill = (ctx: EntryCtx, item: PillNavRailItem) => {
  if (!ctx.isCompact || item.disabled) return null;
  return (
    <Box
      role="tooltip"
      aria-hidden="true"
      data-pill="true"
      className={ctx.styles.pill}
      data-testid={`${ctx.testId}-pill-${item.id}`}
    >
      <Box>{item.label}</Box>
      {renderBadge(item.badge)}
    </Box>
  );
};

function fireSelect(p: PillNavRailProps, idx: number, item: PillNavRailItem) {
  if (item.disabled || !p.onSelect) return;
  p.onSelect(idx, item);
}

function renderNavItem(ctx: EntryCtx, entry: IndexedItem, sel: boolean) {
  const { item, idx } = entry;
  const aria = selectionState.resolveItemAria(item.ariaLabel, item.label);
  return (
    <M3eNavItem
      selected={sel}
      disabled={Boolean(item.disabled)}
      href={item.href}
      target={item.target}
      orientation="horizontal"
      aria-label={aria}
      onClick={() => fireSelect(ctx.props, idx, item)}
    >
      {renderIcon(item, sel)}
      {ctx.isCompact ? null : item.label}
    </M3eNavItem>
  );
}

function renderEntry(ctx: EntryCtx, entry: IndexedItem) {
  const { item, idx } = entry;
  const sel = idx === ctx.active;
  return (
    <Fragment key={item.id}>
      {item.separator ? (
        <Box
          role="separator"
          className={ctx.styles.divider}
          data-testid={`${ctx.testId}-sep-${item.id}`}
        />
      ) : null}
      <Box
        className={ctx.styles.entry}
        data-selected={String(sel)}
        data-testid={`${ctx.testId}-item-${item.id}`}
      >
        {renderNavItem(ctx, entry, sel)}
        {renderPill(ctx, item)}
      </Box>
    </Fragment>
  );
}

const renderSlot = (node: ReactNode, cls: string, tid: string) =>
  node ? (
    <Box className={cls} data-testid={tid}>
      {node}
    </Box>
  ) : null;

function renderRailItems(ctx: EntryCtx): ReactElement {
  const { top, bottom } = selectionState.partitionBySection(ctx.props.items);
  return (
    <>
      {top.map((e) => renderEntry(ctx, e))}
      {bottom.length > 0 ? (
        <Box
          className={ctx.styles.spacer}
          aria-hidden="true"
          data-testid={`${ctx.testId}-spacer`}
        />
      ) : null}
      {bottom.map((e) => renderEntry(ctx, e))}
    </>
  );
}

export function PillNavRail(props: PillNavRailProps): ReactElement {
  const cfg = selectionState.resolveRailConfig(props);
  const styles = pillNavRail({ side: cfg.side });
  const ctx: EntryCtx = { ...cfg, props, styles };
  const label =
    props.ariaLabel ||
    resolveA11yString(props.locale, 'verticalAppBarNavLabel');
  return (
    <Box
      className={cx(styles.root, props.className)}
      data-side={cfg.side}
      data-mode={cfg.mode}
      data-testid={cfg.testId}
    >
      {renderSlot(props.home, styles.slotArea, `${cfg.testId}-home`)}
      {renderSlot(props.header, styles.slotArea, `${cfg.testId}-header`)}
      <M3eNavRail mode={cfg.mode} className={styles.rail} aria-label={label}>
        {renderRailItems(ctx)}
      </M3eNavRail>
      {renderSlot(props.children, styles.slotArea, `${cfg.testId}-children`)}
      {renderSlot(props.footer, styles.slotArea, `${cfg.testId}-footer`)}
    </Box>
  );
}
