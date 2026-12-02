import React, { type ReactElement } from 'react';
import { Box } from 'styled-system/jsx';
import { resolveCardTabletopString } from '../../i18n/card-tabletop-strings';
import { cardHandState, type CardHandProps } from '../../theme/card-hand-state';
import { cardZoneMath, type CardItem } from '../../theme/card-zone-math';

type CardHandRuntime = Parameters<typeof cardHandState.selectCard>[1];

const resolveRootCls = (x?: string) => (x ? `card_hand ${x}` : 'card_hand');
const resolveTestId = (p: CardHandProps) => p.dataTestId ?? 'card-hand';
const resolveAria = (p: CardHandProps) =>
  p.ariaLabel || resolveCardTabletopString(p.locale, 'cardHandLabel');

function buildSlotSpec(
  props: CardHandProps,
  rt: CardHandRuntime,
  entry: Readonly<{ card: CardItem; index: number }>
) {
  return {
    tid: resolveTestId(props),
    selected: rt.selectedIds.includes(entry.card.id),
    tabIndex: entry.index === rt.focusedIndex ? 0 : -1,
    canDrag: cardHandState.isDraggable(props, entry.card),
    geo: cardZoneMath.computeFanSlot(entry.index, props.cards.length, {
      layout: cardHandState.resolveLayout(props),
      maxSpreadDeg: cardHandState.resolveSpread(props),
      activeIndex: rt.activeIndex,
    }),
  };
}

const renderSlotInner = (
  card: CardItem,
  index: number,
  rt: CardHandRuntime
): ReactElement => (
  <Box
    className="card_hand_card_inner"
    onPointerEnter={() => rt.setHovered(index)}
    onPointerLeave={() => rt.setHovered(-1)}
  >
    {card.content}
  </Box>
);

type SlotEntry = Readonly<{ card: CardItem; index: number }>;

function renderCardSlot(p: CardHandProps, rt: CardHandRuntime, e: SlotEntry) {
  const s = buildSlotSpec(p, rt, e);
  return (
    <Box
      key={e.card.id}
      ref={(el) => cardHandState.syncSlotGeometry(el, s.geo)}
      className="card_hand_slot"
      role="option"
      tabIndex={s.tabIndex}
      aria-selected={s.selected}
      aria-disabled={Boolean(e.card.disabled)}
      draggable={s.canDrag}
      data-card-index={String(e.index)}
      data-selected={String(s.selected)}
      data-testid={`${s.tid}-card-${e.card.id}`}
      onClick={() => cardHandState.selectCard(p, rt, e.card)}
      onFocus={() => rt.setFocused(e.index)}
      onKeyDown={(ev) => cardHandState.handleCardKeyDown(p, rt, { ...e, ev })}
      onDragStart={(ev) => cardHandState.handleCardDragStart(e.card, ev)}
    >
      <Box className="card_sr_only">{e.card.label}</Box>
      {renderSlotInner(e.card, e.index, rt)}
    </Box>
  );
}

const renderEmpty = (props: CardHandProps): ReactElement => (
  <Box
    className="card_hand_empty"
    data-testid={`${resolveTestId(props)}-empty`}
  >
    {resolveCardTabletopString(props.locale, 'cardHandEmpty')}
  </Box>
);

const renderHandBody = (props: CardHandProps, rt: CardHandRuntime) =>
  props.cards.length === 0
    ? renderEmpty(props)
    : props.cards.map((card, index) =>
        renderCardSlot(props, rt, { card, index })
      );

function useHandRuntime(props: CardHandProps): CardHandRuntime {
  const [innerSel, setSelected] = React.useState<readonly string[]>(
    () => props.defaultSelectedIds ?? []
  );
  const [rawFocus, setFocused] = React.useState(0);
  const [hovered, setHovered] = React.useState(-1);
  const focusedIndex = cardHandState.resolveFocusIdx(
    rawFocus,
    props.cards.length
  );
  return {
    selectedIds: props.selectedIds ?? innerSel,
    focusedIndex,
    activeIndex: hovered >= 0 ? hovered : focusedIndex,
    setSelected,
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
