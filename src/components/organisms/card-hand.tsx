import React, { type ReactElement } from 'react';
import { Box } from 'styled-system/jsx';
import { resolveCardTabletopString } from '../../i18n/card-tabletop-strings';
import { cardDragRuntime } from '../../theme/card-drag-runtime';
import { cardFlightRuntime } from '../../theme/card-flight-runtime';
import { cardHandState, type CardHandProps } from '../../theme/card-hand-state';
import { cardZoneMath, type CardItem } from '../../theme/card-zone-math';
import { FlipCard } from '../molecules/flip-card';

type CardHandRuntime = Parameters<typeof cardHandState.selectCard>[1];
type SlotEntry = Readonly<{ card: CardItem; index: number }>;

const resolveRootCls = (x?: string) => (x ? `card_hand ${x}` : 'card_hand');
const resolveTestId = (p: CardHandProps) => p.dataTestId ?? 'card-hand';
const resolveAria = (p: CardHandProps) =>
  p.ariaLabel || resolveCardTabletopString(p.locale, 'cardHandLabel');

function buildSlotSpec(p: CardHandProps, rt: CardHandRuntime, e: SlotEntry) {
  return {
    tid: resolveTestId(p),
    selected: rt.selectedIds.includes(e.card.id),
    flipped: cardZoneMath.resolveCardFlipped(e.card, rt.flippedIds),
    tabIndex: e.index === rt.focusedIndex ? 0 : -1,
    canDrag: cardHandState.isDraggable(p, e.card),
    geo: cardZoneMath.computeFanSlot(e.index, p.cards.length, {
      layout: cardHandState.resolveLayout(p),
      maxSpreadDeg: cardHandState.resolveSpread(p),
      activeIndex: rt.activeIndex,
    }),
  };
}

const renderSlotInner = (
  p: CardHandProps,
  rt: CardHandRuntime,
  e: SlotEntry & Readonly<{ flipped: boolean }>
): ReactElement => (
  <>
    <Box className="card_sr_only">{e.card.label}</Box>
    <Box
      className="card_hand_card_inner"
      onPointerEnter={() => rt.setHovered(e.index)}
      onPointerLeave={() => rt.setHovered(-1)}
    >
      {React.createElement(
        FlipCard,
        cardZoneMath.buildTabletopFlipProps(e.card, {
          flipped: e.flipped,
          tiltStrength: p.tiltStrength,
          locale: p.locale,
          testId: `${resolveTestId(p)}-flip-${e.card.id}`,
        })
      )}
    </Box>
  </>
);

const onSlotClick = (
  p: CardHandProps,
  rt: CardHandRuntime,
  e: SlotEntry & Readonly<{ host?: object | null }>
): void => {
  cardFlightRuntime.snapshotCard(e.card.id, e.host);
  if (!cardDragRuntime.consumeDragged(e.host))
    cardHandState.selectCard(p, rt, e.card);
};

const syncSlotRef =
  (id: string, geo: ReturnType<typeof cardZoneMath.computeFanSlot>) =>
  (el: HTMLDivElement | null) => {
    cardHandState.syncSlotGeometry(el, geo);
    cardFlightRuntime.trackCard(id, el);
  };

const onSlotDown =
  (id: string, canDrag: boolean) =>
  (ev: Parameters<typeof cardDragRuntime.startDrag>[0]) =>
    cardDragRuntime.startDrag(ev, id, canDrag);

function renderCardSlot(p: CardHandProps, rt: CardHandRuntime, e: SlotEntry) {
  const s = buildSlotSpec(p, rt, e);
  return (
    <Box
      key={e.card.id}
      ref={syncSlotRef(e.card.id, s.geo)}
      className="card_hand_slot"
      role="option"
      tabIndex={s.tabIndex}
      aria-selected={s.selected}
      aria-disabled={Boolean(e.card.disabled)}
      data-draggable={String(s.canDrag)}
      data-card-index={String(e.index)}
      data-selected={String(s.selected)}
      data-testid={`${s.tid}-card-${e.card.id}`}
      onClick={(ev) => onSlotClick(p, rt, { ...e, host: ev.currentTarget })}
      onFocus={() => rt.setFocused(e.index)}
      onKeyDown={(ev) => cardHandState.handleCardKeyDown(p, rt, { ...e, ev })}
      onPointerDown={onSlotDown(e.card.id, s.canDrag)}
      onPointerMove={cardDragRuntime.moveDrag}
      onPointerUp={cardDragRuntime.endDrag}
      onPointerCancel={cardDragRuntime.endDrag}
    >
      {renderSlotInner(p, rt, { ...e, flipped: s.flipped })}
    </Box>
  );
}

const renderEmpty = (p: CardHandProps): ReactElement => (
  <Box className="card_hand_empty" data-testid={`${resolveTestId(p)}-empty`}>
    {resolveCardTabletopString(p.locale, 'cardHandEmpty')}
  </Box>
);

const renderHandBody = (p: CardHandProps, rt: CardHandRuntime) =>
  p.cards.length === 0
    ? renderEmpty(p)
    : p.cards.map((card, index) => renderCardSlot(p, rt, { card, index }));

function useHandRuntime(p: CardHandProps): CardHandRuntime {
  const [innerSel, setSelected] = React.useState<readonly string[]>(
    () => p.defaultSelectedIds ?? []
  );
  const [flippedIds, setFlipped] = React.useState<readonly string[]>(() =>
    cardZoneMath.collectDefaultFlippedIds(p.cards)
  );
  const [rawFocus, setFocused] = React.useState(0);
  const [hovered, setHovered] = React.useState(-1);
  const focusedIndex = cardHandState.resolveFocusIdx(rawFocus, p.cards.length);
  return {
    selectedIds: p.selectedIds ?? innerSel,
    flippedIds,
    focusedIndex,
    activeIndex: hovered >= 0 ? hovered : focusedIndex,
    setSelected,
    setFlipped,
    setFocused,
    setHovered,
  };
}

export function CardHand(props: CardHandProps): ReactElement {
  const rt = useHandRuntime(props);
  const hasCards = props.cards.length > 0;
  return (
    <Box
      id={props.id}
      className={resolveRootCls(props.className)}
      role={hasCards ? 'listbox' : 'region'}
      aria-label={resolveAria(props)}
      aria-multiselectable={
        hasCards ? cardHandState.resolveMode(props) === 'multiple' : undefined
      }
      data-card-hand="true"
      data-layout={cardHandState.resolveLayout(props)}
      data-count={String(props.cards.length)}
      data-testid={resolveTestId(props)}
    >
      {renderHandBody(props, rt)}
    </Box>
  );
}
