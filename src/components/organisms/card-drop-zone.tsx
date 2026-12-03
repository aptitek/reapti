import React, { type ReactElement } from 'react';
import { Box } from 'styled-system/jsx';
import { resolveCardTabletopString } from '../../i18n/card-tabletop-strings';
import { cardDragRuntime } from '../../theme/card-drag-runtime';
import { cardFlightRuntime } from '../../theme/card-flight-runtime';
import {
  cardDropZoneState,
  type CardDropZoneProps,
} from '../../theme/card-drop-zone-state';
import {
  cardZoneMath,
  type CardDropZoneStatus,
  type CardItem,
} from '../../theme/card-zone-math';
import { FlipCard } from '../molecules/flip-card';

type DropDragState = Parameters<typeof cardDropZoneState.resolveStatus>[1];

const resolveRootCls = (x?: string) =>
  x ? `card_drop_zone ${x}` : 'card_drop_zone';
const resolveTestId = (p: CardDropZoneProps) =>
  p.dataTestId ?? 'card-drop-zone';
const resolveAria = (p: CardDropZoneProps) =>
  p.ariaLabel ||
  p.label ||
  resolveCardTabletopString(p.locale, 'cardDropZoneLabel');

function renderPlaceholder(p: CardDropZoneProps, status: CardDropZoneStatus) {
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

const renderZoneCard = (
  p: CardDropZoneProps,
  card: CardItem,
  flipped: boolean
): ReactElement => (
  <Box
    key={card.id}
    ref={(el) => cardFlightRuntime.trackCard(card.id, el)}
    className="card_drop_zone_item"
    data-card-id={card.id}
    data-testid={`${resolveTestId(p)}-card-${card.id}`}
  >
    {React.createElement(
      FlipCard,
      cardZoneMath.buildTabletopFlipProps(card, {
        flipped,
        tiltStrength: p.tiltStrength,
        locale: p.locale,
        testId: `${resolveTestId(p)}-flip-${card.id}`,
      })
    )}
  </Box>
);

type ZoneBodyCtx = Readonly<{
  cards: readonly CardItem[];
  status: CardDropZoneStatus;
  flippedIds: readonly string[];
}>;

const renderZoneCards = (p: CardDropZoneProps, ctx: ZoneBodyCtx) =>
  ctx.cards.length > 0
    ? ctx.cards.map((c) =>
        renderZoneCard(p, c, cardZoneMath.resolveCardFlipped(c, ctx.flippedIds))
      )
    : renderPlaceholder(p, ctx.status);

function renderZoneInner(p: CardDropZoneProps, ctx: ZoneBodyCtx): ReactElement {
  return (
    <>
      <Box className="card_sr_only">{resolveAria(p)}</Box>
      {p.label ? (
        <Box
          className="card_drop_zone_label"
          data-testid={`${resolveTestId(p)}-label`}
        >
          {p.label}
        </Box>
      ) : null}
      <Box className="card_drop_zone_body">{renderZoneCards(p, ctx)}</Box>
    </>
  );
}

const canFlipZone = (p: CardDropZoneProps, count: number): boolean =>
  Boolean(p.flipOnClick) && count > 0;
const isZoneInteractive = (p: CardDropZoneProps, count: number): boolean =>
  !p.disabled && (Boolean(p.onZoneActivate) || canFlipZone(p, count));

function useDropZoneCtx(props: CardDropZoneProps) {
  const [dragState, setDragState] = React.useState<DropDragState>('none');
  const cards = cardDropZoneState.resolveCards(props);
  const [flippedIds, setFlipped] = React.useState<readonly string[]>(() =>
    cardZoneMath.collectDefaultFlippedIds(cards)
  );
  return {
    cards,
    status: cardDropZoneState.resolveStatus(props, dragState),
    interactive: isZoneInteractive(props, cards.length),
    flippedIds,
    setFlipped,
    setDragState,
  };
}

const fireDrop = (p: CardDropZoneProps, id: string) =>
  p.onCardDrop?.(id, p.zoneId ?? '');

const bindZone =
  (p: CardDropZoneProps, setDrag: (next: DropDragState) => void) =>
  (el: EventTarget | null) =>
    cardDragRuntime.bindDropZone(el, {
      onHover: (id) =>
        setDrag(cardDropZoneState.isDropAllowed(p, id) ? 'valid' : 'invalid'),
      onLeave: () => setDrag('none'),
      onDrop: (id) => {
        setDrag('none');
        if (cardDropZoneState.isDropAllowed(p, id)) fireDrop(p, id);
      },
    });

const makeDragOver =
  (p: CardDropZoneProps, set: (n: DropDragState) => void) =>
  (ev: Parameters<typeof cardDropZoneState.handleDragOver>[1]) =>
    cardDropZoneState.handleDragOver(p, ev, set);

export function CardDropZone(props: CardDropZoneProps): ReactElement {
  const ctx = useDropZoneCtx(props);
  return (
    <Box
      id={props.id}
      ref={bindZone(props, ctx.setDragState)}
      className={resolveRootCls(props.className)}
      role="button"
      tabIndex={ctx.interactive ? 0 : -1}
      aria-disabled={Boolean(props.disabled)}
      data-card-drop-zone="true"
      data-variant={cardDropZoneState.resolveVariant(props)}
      data-layout={cardDropZoneState.resolveLayout(props)}
      data-status={ctx.status}
      data-count={String(ctx.cards.length)}
      data-interactive={String(ctx.interactive)}
      data-testid={resolveTestId(props)}
      onDragOver={makeDragOver(props, ctx.setDragState)}
      onDragLeave={() => ctx.setDragState('none')}
      onDrop={(ev) => cardDropZoneState.handleDrop(props, ev, ctx.setDragState)}
      onClick={() => cardDropZoneState.handleZoneActivate(props, ctx)}
      onKeyDown={(ev) => cardDropZoneState.handleZoneKeyDown(props, ev, ctx)}
    >
      {renderZoneInner(props, ctx)}
    </Box>
  );
}
