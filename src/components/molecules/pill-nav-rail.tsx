import { M3eBadge } from '@m3e/react/badge';
import { M3eIcon } from '@m3e/react/icon';
import { M3eNavItem } from '@m3e/react/nav-bar';
import { M3eNavRail } from '@m3e/react/nav-rail';
import type { ReactElement, ReactNode } from 'react';
import { cx } from 'styled-system/css';
import { Box } from 'styled-system/jsx';
import { pillNavRail } from 'styled-system/recipes';
import { resolveA11yString } from '../../i18n/strings';
import { selectionState } from '../../lib/state/selection';
import type {
  PillNavRailItem,
  PillNavRailMode,
  PillNavRailSide,
} from '../../tokens/slot-recipes';

export type { PillNavRailItem, PillNavRailMode, PillNavRailSide };

export interface PillNavRailProps {
  readonly items: readonly PillNavRailItem[];
  readonly side?: PillNavRailSide;
  readonly mode?: PillNavRailMode;
  readonly selectedIndex?: number;
  readonly selectedId?: string;
  readonly defaultIndex?: number;
  readonly onSelect?: (index: number, item: PillNavRailItem) => void;
  readonly header?: ReactNode;
  readonly footer?: ReactNode;
  readonly ariaLabel?: string;
  readonly locale?: string;
  readonly className?: string;
  readonly dataTestId?: string;
}

type RailStyles = ReturnType<typeof pillNavRail>;

interface EntryCtx {
  readonly props: PillNavRailProps;
  readonly styles: RailStyles;
  readonly testId: string;
  readonly active: number;
  readonly isCompact: boolean;
  readonly orient: 'vertical' | 'horizontal';
}

const renderIcon = (item: PillNavRailItem, sel: boolean) => {
  const name = selectionState.pickActiveOption(
    sel,
    item.selectedIcon,
    item.icon
  );
  return name ? <M3eIcon slot="icon" name={name} data-icon={name} /> : null;
};

const renderPill = (item: PillNavRailItem, cls: string, tid: string) => {
  const badge = item.badge !== undefined ? String(item.badge) : null;
  return (
    <Box
      role="tooltip"
      aria-hidden="true"
      data-pill="true"
      className={cls}
      data-testid={`${tid}-pill-${item.id}`}
    >
      <Box>{item.label}</Box>
      {badge ? <M3eBadge>{badge}</M3eBadge> : null}
    </Box>
  );
};

function fireSelect(p: PillNavRailProps, idx: number, item: PillNavRailItem) {
  if (item.disabled || !p.onSelect) return;
  p.onSelect(idx, item);
}

function renderEntry(ctx: EntryCtx, item: PillNavRailItem, idx: number) {
  const sel = idx === ctx.active;
  const showPill = ctx.isCompact && !item.disabled;
  return (
    <Box
      key={item.id}
      className={ctx.styles.entry}
      data-selected={String(sel)}
      data-testid={`${ctx.testId}-item-${item.id}`}
    >
      <M3eNavItem
        selected={sel}
        disabled={Boolean(item.disabled)}
        href={item.href}
        target={item.target}
        orientation={ctx.orient}
        aria-label={item.ariaLabel}
        onClick={() => fireSelect(ctx.props, idx, item)}
      >
        {renderIcon(item, sel)}
        {item.label}
      </M3eNavItem>
      {showPill ? renderPill(item, ctx.styles.pill, ctx.testId) : null}
    </Box>
  );
}

const renderSlot = (node: ReactNode, cls: string, tid: string) =>
  node ? (
    <Box className={cls} data-testid={tid}>
      {node}
    </Box>
  ) : null;

const resolveSide = (side?: PillNavRailSide): PillNavRailSide =>
  side === 'right' ? 'right' : 'left';

const resolveMode = (mode?: PillNavRailMode): PillNavRailMode =>
  mode === 'expanded' ? 'expanded' : 'compact';

function buildEntryCtx(
  props: PillNavRailProps,
  styles: RailStyles,
  mode: PillNavRailMode
): EntryCtx {
  const isCompact = mode === 'compact';
  return {
    props,
    styles,
    testId: props.dataTestId ?? 'pill-nav-rail',
    active: selectionState.resolveActiveIndex(props.items, props),
    isCompact,
    orient: isCompact ? 'vertical' : 'horizontal',
  };
}

export function PillNavRail(props: PillNavRailProps): ReactElement {
  const side = resolveSide(props.side);
  const mode = resolveMode(props.mode);
  const styles = pillNavRail({ side });
  const ctx = buildEntryCtx(props, styles, mode);
  const label =
    props.ariaLabel ||
    resolveA11yString(props.locale, 'verticalAppBarNavLabel');
  return (
    <Box
      className={cx(styles.root, props.className)}
      data-side={side}
      data-mode={mode}
      data-testid={ctx.testId}
    >
      {renderSlot(props.header, styles.slotArea, `${ctx.testId}-header`)}
      <M3eNavRail mode={mode} className={styles.rail} aria-label={label}>
        {props.items.map((item, idx) => renderEntry(ctx, item, idx))}
      </M3eNavRail>
      {renderSlot(props.footer, styles.slotArea, `${ctx.testId}-footer`)}
    </Box>
  );
}
