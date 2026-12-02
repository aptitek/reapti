import React, { type ReactElement } from 'react';
import { M3eButton } from '@m3e/react/button';
import { M3eIcon } from '@m3e/react/icon';
import { Box } from 'styled-system/jsx';
import { resolveCardTabletopString } from '../../i18n/card-tabletop-strings';
import { cardGridState, type CardGridProps } from '../../theme/card-grid-state';
import type { CardItem } from '../../theme/card-zone-math';

type GridKeyEvent = Readonly<{ key: string; preventDefault?: () => void }>;

const resolveRootCls = (x?: string) => (x ? `card_grid ${x}` : 'card_grid');
const resolveTestId = (p: CardGridProps) => p.dataTestId ?? 'card-grid';
const resolveAria = (p: CardGridProps) =>
  p.ariaLabel ||
  p.title ||
  resolveCardTabletopString(p.locale, 'cardGridLabel');

const FS_META = {
  true: {
    key: 'cardGridFullscreenClose',
    icon: 'close_fullscreen',
    role: 'dialog',
    modal: 'true',
  },
  false: {
    key: 'cardGridFullscreenOpen',
    icon: 'open_in_full',
    role: 'region',
    modal: undefined,
  },
} as const;

function renderFsBtn(p: CardGridProps, fs: boolean, onToggle: () => void) {
  if (!cardGridState.resolveAllowFullscreen(p)) return null;
  const spec = FS_META[fs ? 'true' : 'false'];
  return (
    <M3eButton
      variant="tonal"
      className="card_grid_fs_btn"
      aria-label={resolveCardTabletopString(p.locale, spec.key)}
      data-fullscreen={String(fs)}
      data-testid={`${resolveTestId(p)}-fullscreen-toggle`}
      onClick={onToggle}
    >
      <M3eIcon name={spec.icon} aria-hidden="true" />
    </M3eButton>
  );
}

function renderHeader(p: CardGridProps, fs: boolean, onToggle: () => void) {
  if (!cardGridState.hasHeader(p)) return null;
  const tid = resolveTestId(p);
  return (
    <Box className="card_grid_header" data-testid={`${tid}-header`}>
      <Box className="card_grid_title_group">
        {p.title ? <Box className="card_grid_title">{p.title}</Box> : null}
        <Box className="card_grid_count" data-testid={`${tid}-count`}>
          {String(p.cards.length)}
        </Box>
      </Box>
      {renderFsBtn(p, fs, onToggle)}
    </Box>
  );
}

function renderGridCell(p: CardGridProps, card: CardItem, selected: boolean) {
  const selectable = Boolean(p.onCardSelect) && !card.disabled;
  return (
    <Box
      key={card.id}
      className="card_grid_cell"
      role="option"
      tabIndex={selectable ? 0 : -1}
      aria-label={card.label}
      aria-selected={selected}
      aria-disabled={Boolean(card.disabled)}
      data-card-id={card.id}
      data-selected={String(selected)}
      data-selectable={String(selectable)}
      data-testid={`${resolveTestId(p)}-card-${card.id}`}
      onClick={() => cardGridState.selectGridCard(p, card)}
      onKeyDown={(ev) => cardGridState.handleGridCardKeyDown(p, card, ev)}
    >
      {card.content}
    </Box>
  );
}

const renderEmptyGrid = (p: CardGridProps) => (
  <Box className="card_grid_empty" data-testid={`${resolveTestId(p)}-empty`}>
    {resolveCardTabletopString(p.locale, 'cardGridEmpty')}
  </Box>
);

function renderGridBody(p: CardGridProps, onEsc?: (ev: GridKeyEvent) => void) {
  if (p.cards.length === 0) return renderEmptyGrid(p);
  const selectedIds = cardGridState.resolveSelectedIds(p);
  return (
    <Box
      ref={(el) => cardGridState.syncColumns(el, p.columns)}
      className="card_grid_list"
      role="listbox"
      tabIndex={onEsc ? 0 : undefined}
      aria-label={resolveAria(p)}
      aria-multiselectable="true"
      data-fixed-cols={String(cardGridState.hasFixedCols(p))}
      data-testid={`${resolveTestId(p)}-list`}
      onKeyDown={onEsc}
    >
      {p.cards.map((c) => renderGridCell(p, c, selectedIds.includes(c.id)))}
    </Box>
  );
}

const makeEsc = (
  p: CardGridProps,
  fs: boolean,
  setInner: (n: boolean) => void
) =>
  fs
    ? (ev: GridKeyEvent) =>
        cardGridState.closeFullscreenOnEscape(p, {
          fullscreen: fs,
          ev,
          setInner,
        })
    : undefined;

function useGridFs(props: CardGridProps) {
  const [innerFs, setInnerFs] = React.useState(
    Boolean(props.defaultFullscreen)
  );
  const fs = props.fullscreen ?? innerFs;
  const meta = FS_META[fs ? 'true' : 'false'];
  return {
    fs,
    ...meta,
    onToggle: () => cardGridState.toggleFullscreen(props, fs, setInnerFs),
    esc: makeEsc(props, fs, setInnerFs),
  };
}

export function CardGrid(props: CardGridProps): ReactElement {
  const g = useGridFs(props);
  return (
    <Box
      id={props.id}
      className={resolveRootCls(props.className)}
      role={g.role}
      aria-modal={g.modal}
      aria-label={resolveAria(props)}
      data-fullscreen={String(g.fs)}
      data-count={String(props.cards.length)}
      data-testid={resolveTestId(props)}
    >
      {renderHeader(props, g.fs, g.onToggle)}
      <Box className="card_grid_scroll">{renderGridBody(props, g.esc)}</Box>
    </Box>
  );
}
