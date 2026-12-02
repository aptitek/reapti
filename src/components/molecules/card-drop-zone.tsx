import React, { type ReactElement } from 'react';
import { Box } from 'styled-system/jsx';
import { resolveCardTabletopString } from '../../i18n/card-tabletop-strings';
import {
  cardDropZoneState,
  type CardDropZoneProps,
} from '../../theme/card-drop-zone-state';

type DropDragState = Parameters<typeof cardDropZoneState.resolveStatus>[1];
import type { CardDropZoneStatus, CardItem } from '../../theme/card-zone-math';

const resolveRootCls = (x?: string) =>
  x ? `card_drop_zone ${x}` : 'card_drop_zone';
const resolveTestId = (p: CardDropZoneProps) =>
  p.dataTestId ?? 'card-drop-zone';
const resolveAria = (p: CardDropZoneProps) =>
  p.ariaLabel ||
  p.label ||
  resolveCardTabletopString(p.locale, 'cardDropZoneLabel');

function renderPlaceholder(
  p: CardDropZoneProps,
  status: CardDropZoneStatus
): ReactElement {
  const key =
    status === 'invalid' ? 'cardDropZoneInvalid' : 'cardDropZoneEmpty';
  return (
    <Box
      className="card_drop_zone_placeholder"
      data-testid={`${resolveTestId(p)}-placeholder`}
    >
      {p.placeholder ?? resolveCardTabletopString(p.locale, key)}
    </Box>
  );
}

const renderZoneCard = (card: CardItem, tid: string): ReactElement => (
  <Box
    key={card.id}
    className="card_drop_zone_item"
    data-card-id={card.id}
    data-testid={`${tid}-card-${card.id}`}
  >
    {card.content}
  </Box>
);

function renderZoneInner(
  p: CardDropZoneProps,
  cards: readonly CardItem[],
  status: CardDropZoneStatus
): ReactElement {
  const tid = resolveTestId(p);
  return (
    <>
      <Box className="card_sr_only">{resolveAria(p)}</Box>
      {p.label ? (
        <Box className="card_drop_zone_label" data-testid={`${tid}-label`}>
          {p.label}
        </Box>
      ) : null}
      <Box className="card_drop_zone_body">
        {cards.length > 0
          ? cards.map((card) => renderZoneCard(card, tid))
          : renderPlaceholder(p, status)}
      </Box>
    </>
  );
}

function useDropZoneCtx(props: CardDropZoneProps) {
  const [dragState, setDragState] = React.useState<DropDragState>('none');
  const cards = cardDropZoneState.resolveCards(props);
  return {
    cards,
    status: cardDropZoneState.resolveStatus(props, dragState),
    interactive: !props.disabled && Boolean(props.onZoneActivate),
    setDragState,
  };
}

export function CardDropZone(props: CardDropZoneProps): ReactElement {
  const ctx = useDropZoneCtx(props);
  return (
    <Box
      id={props.id}
      className={resolveRootCls(props.className)}
      role="button"
      tabIndex={ctx.interactive ? 0 : -1}
      aria-disabled={Boolean(props.disabled)}
      data-variant={cardDropZoneState.resolveVariant(props)}
      data-layout={cardDropZoneState.resolveLayout(props)}
      data-status={ctx.status}
      data-count={String(ctx.cards.length)}
      data-interactive={String(ctx.interactive)}
      data-testid={resolveTestId(props)}
      onDragOver={(ev) =>
        cardDropZoneState.handleDragOver(props, ev, ctx.setDragState)
      }
      onDragLeave={() => ctx.setDragState('none')}
      onDrop={(ev) => cardDropZoneState.handleDrop(props, ev, ctx.setDragState)}
      onClick={() => cardDropZoneState.handleZoneActivate(props)}
      onKeyDown={(ev) => cardDropZoneState.handleZoneKeyDown(props, ev)}
    >
      {renderZoneInner(props, ctx.cards, ctx.status)}
    </Box>
  );
}
