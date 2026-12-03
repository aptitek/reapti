import React, { type ReactElement } from 'react';
import { M3eButton } from '@m3e/react/button';
import { M3eIcon } from '@m3e/react/icon';
import { Box } from 'styled-system/jsx';
import { resolveCardTabletopString } from '../../i18n/card-tabletop-strings';
import { cardGridState, type CardGridProps } from '../../theme/card-grid-state';
import { cardZoneMath, type CardItem } from '../../theme/card-zone-math';
import { FlipCard } from '../molecules/flip-card';

type GridKeyEvent = Readonly<{ key: string; preventDefault?: () => void }>;
type GridFlipCtx = Readonly<{
  flippedIds: readonly string[];
  setFlipped: (ids: readonly string[]) => void;
}>;
type CellCtx = Readonly<{ selected: boolean; flip: GridFlipCtx }>;

const rootCls = (x?: string) => (x ? `card_grid ${x}` : 'card_grid');
const tidOf = (p: CardGridProps) => p.dataTestId ?? 'card-grid';
const ariaOf = (p: CardGridProps) =>
  p.ariaLabel ||
  p.title ||
  resolveCardTabletopString(p.locale, 'cardGridLabel');

const renderFsBtn = (p: CardGridProps, fs: boolean, onToggle: () => void) => {
  if (!cardGridState.resolveAllowFullscreen(p)) return null;
  const s = cardGridState.resolveFsMeta(fs);
  return (
    <M3eButton
      variant="tonal"
      className="card_grid_fs_btn"
      aria-label={resolveCardTabletopString(p.locale, s.key)}
      data-fullscreen={String(fs)}
      data-testid={`${tidOf(p)}-fullscreen-toggle`}
      onClick={onToggle}
    >
      <M3eIcon name={s.icon} aria-hidden="true" />
    </M3eButton>
  );
};

const renderHeader = (p: CardGridProps, fs: boolean, onToggle: () => void) => {
  if (!cardGridState.hasHeader(p)) return null;
  return (
    <Box className="card_grid_header" data-testid={`${tidOf(p)}-header`}>
      <Box className="card_grid_title_group">
        {p.title ? <Box className="card_grid_title">{p.title}</Box> : null}
        <Box className="card_grid_count" data-testid={`${tidOf(p)}-count`}>
          {String(p.cards.length)}
        </Box>
      </Box>
      {renderFsBtn(p, fs, onToggle)}
    </Box>
  );
};

const renderCellCard = (p: CardGridProps, card: CardItem, flip: GridFlipCtx) =>
  React.createElement(
    FlipCard,
    cardZoneMath.buildTabletopFlipProps(card, {
      flipped: cardZoneMath.resolveCardFlipped(card, flip.flippedIds),
      tiltStrength: p.tiltStrength,
      locale: p.locale,
      testId: `${tidOf(p)}-flip-${card.id}`,
    })
  );

function renderGridCell(p: CardGridProps, card: CardItem, ctx: CellCtx) {
  const selectable = cardGridState.isCellInteractive(p, card);
  return (
    <Box
      key={card.id}
      className="card_grid_cell"
      role="option"
      tabIndex={selectable ? 0 : -1}
      aria-selected={ctx.selected}
      aria-disabled={Boolean(card.disabled)}
      data-selected={String(ctx.selected)}
      data-selectable={String(selectable)}
      data-testid={`${tidOf(p)}-card-${card.id}`}
      onClick={() => cardGridState.selectGridCard(p, card, ctx.flip)}
      onKeyDown={(ev) =>
        cardGridState.handleGridCardKeyDown(p, card, { ev, ...ctx.flip })
      }
    >
      <Box className="card_sr_only">{card.label}</Box>
      {renderCellCard(p, card, ctx.flip)}
    </Box>
  );
}

const renderEmptyGrid = (p: CardGridProps) => (
  <Box className="card_grid_empty" data-testid={`${tidOf(p)}-empty`}>
    {resolveCardTabletopString(p.locale, 'cardGridEmpty')}
  </Box>
);

const renderGridBody = (
  p: CardGridProps,
  flip: GridFlipCtx,
  onEsc?: (ev: GridKeyEvent) => void
) => {
  if (p.cards.length === 0) return renderEmptyGrid(p);
  const sel = cardGridState.resolveSelectedIds(p);
  return (
    <Box
      ref={(el) => cardGridState.syncColumns(el, p.columns)}
      className="card_grid_list"
      role="listbox"
      tabIndex={onEsc ? 0 : undefined}
      aria-label={ariaOf(p)}
      aria-multiselectable="true"
      data-fixed-cols={String(cardGridState.hasFixedCols(p))}
      data-testid={`${tidOf(p)}-list`}
      onKeyDown={onEsc}
    >
      {p.cards.map((c) =>
        renderGridCell(p, c, { selected: sel.includes(c.id), flip })
      )}
    </Box>
  );
};

function useGridFs(props: CardGridProps) {
  const [innerFs, setInnerFs] = React.useState(
    Boolean(props.defaultFullscreen)
  );
  const [flippedIds, setFlipped] = React.useState<readonly string[]>(() =>
    cardZoneMath.collectDefaultFlippedIds(props.cards)
  );
  const fs = props.fullscreen ?? innerFs;
  return {
    fs,
    ...cardGridState.resolveFsMeta(fs),
    flip: { flippedIds, setFlipped },
    onToggle: () => cardGridState.toggleFullscreen(props, fs, setInnerFs),
    esc: cardGridState.createEscHandler(props, fs, setInnerFs),
  };
}

export function CardGrid(props: CardGridProps): ReactElement {
  const g = useGridFs(props);
  return (
    <Box
      id={props.id}
      className={rootCls(props.className)}
      role={g.role}
      aria-modal={g.modal}
      aria-label={ariaOf(props)}
      data-fullscreen={String(g.fs)}
      data-count={String(props.cards.length)}
      data-testid={tidOf(props)}
    >
      {renderHeader(props, g.fs, g.onToggle)}
      <Box className="card_grid_scroll">
        {renderGridBody(props, g.flip, g.esc)}
      </Box>
    </Box>
  );
}
