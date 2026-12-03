import React, { type ReactElement } from 'react';
import { Box } from 'styled-system/jsx';
import { resolveCardTabletopString } from '../../i18n/card-tabletop-strings';
import { cardDeckState, type CardDeckProps } from '../../theme/card-deck-state';
import { cardFlightRuntime } from '../../theme/card-flight-runtime';
import { cardZoneMath } from '../../theme/card-zone-math';
import { FlipCard } from '../molecules/flip-card';

type CardStackLayer = ReturnType<typeof cardZoneMath.computeStackLayer>;

const resolveRootCls = (x?: string) => (x ? `card_deck ${x}` : 'card_deck');
const resolveTestId = (p: CardDeckProps) => p.dataTestId ?? 'card-deck';
const resolveCountAria = (p: CardDeckProps, faceUp: boolean): string =>
  `${resolveCardTabletopString(p.locale, faceUp ? 'cardDeckFaceUp' : 'cardDeckLabel')} (${p.count})`;
function resolveAria(p: CardDeckProps, faceUp: boolean): string {
  if (p.ariaLabel) return p.ariaLabel;
  return p.count <= 0
    ? resolveCardTabletopString(p.locale, 'cardDeckEmpty')
    : resolveCountAria(p, faceUp);
}
const layerCls = (isTop: boolean): string =>
  isTop ? 'card_deck_layer card_deck_top' : 'card_deck_layer';
const layerTid = (tid: string, idx: number, isTop: boolean): string =>
  isTop ? `${tid}-top` : `${tid}-layer-${String(idx)}`;

function renderTopOrBack(
  p: CardDeckProps,
  ctx: Readonly<{ isTop: boolean; faceUp: boolean }>
) {
  if (!ctx.isTop) return p.backContent;
  return React.createElement(
    FlipCard,
    cardDeckState.buildTopFlipProps(p, ctx.faceUp, `${resolveTestId(p)}-flip`)
  );
}
const isTopShowingFront = (
  p: CardDeckProps,
  ctx: Readonly<{ isTop: boolean; faceUp: boolean }>
): boolean => ctx.isTop && ctx.faceUp && p.topCard !== undefined;

function renderLayer(
  p: CardDeckProps,
  layer: CardStackLayer,
  ctx: Readonly<{ isTop: boolean; faceUp: boolean }>
) {
  return (
    <Box
      key={layer.index}
      ref={(el) => cardDeckState.syncLayerTransform(el, layer)}
      className={layerCls(ctx.isTop)}
      data-top={String(ctx.isTop)}
      data-face-up={String(isTopShowingFront(p, ctx))}
      data-testid={layerTid(resolveTestId(p), layer.index, ctx.isTop)}
      aria-hidden={ctx.isTop ? undefined : 'true'}
    >
      {renderTopOrBack(p, ctx)}
    </Box>
  );
}

const renderDeckBadge = (p: CardDeckProps) =>
  cardDeckState.resolveShowCount(p) ? (
    <Box className="card_deck_badge" data-testid={`${resolveTestId(p)}-count`}>
      {p.count}
    </Box>
  ) : null;

const renderDeckLayers = (p: CardDeckProps, ctx: DeckStateCtx) =>
  ctx.layers.length > 0 ? (
    ctx.layers.map((l, i) =>
      renderLayer(p, l, {
        isTop: i === ctx.layers.length - 1,
        faceUp: ctx.faceUp,
      })
    )
  ) : (
    <Box className="card_deck_empty" data-testid={`${resolveTestId(p)}-empty`}>
      {resolveCardTabletopString(p.locale, 'cardDeckEmpty')}
    </Box>
  );

const renderDeckInner = (
  p: CardDeckProps,
  ctx: DeckStateCtx,
  withSr: boolean
) => (
  <>
    {withSr ? (
      <Box className="card_sr_only">{resolveAria(p, ctx.faceUp)}</Box>
    ) : null}
    <Box className="card_deck_stack">{renderDeckLayers(p, ctx)}</Box>
    {renderDeckBadge(p)}
  </>
);

type DeckStateCtx = Readonly<{
  layers: readonly CardStackLayer[];
  faceUp: boolean;
  setFaceUp: (n: boolean) => void;
}>;

function renderInteractiveDeck(p: CardDeckProps, ctx: DeckStateCtx) {
  return (
    <Box
      id={p.id}
      className={resolveRootCls(p.className)}
      role="button"
      tabIndex={0}
      aria-disabled={Boolean(p.disabled)}
      data-variant={cardDeckState.resolveVariant(p)}
      data-face-up={String(ctx.faceUp)}
      data-count={String(p.count)}
      data-interactive="true"
      data-testid={resolveTestId(p)}
      onClick={(ev) => {
        cardFlightRuntime.snapshotDeck(ev.currentTarget);
        cardDeckState.triggerDeckAction(p, ctx.faceUp, ctx.setFaceUp);
      }}
      onKeyDown={(ev) => {
        cardFlightRuntime.snapshotDeck(ev.currentTarget);
        cardDeckState.handleDeckKeyDown(p, ev, ctx);
      }}
    >
      {renderDeckInner(p, ctx, true)}
    </Box>
  );
}

function renderStaticDeck(p: CardDeckProps, ctx: DeckStateCtx) {
  return (
    <Box
      id={p.id}
      className={resolveRootCls(p.className)}
      role="region"
      aria-label={resolveAria(p, ctx.faceUp)}
      data-variant={cardDeckState.resolveVariant(p)}
      data-face-up={String(ctx.faceUp)}
      data-count={String(p.count)}
      data-interactive="false"
      data-testid={resolveTestId(p)}
    >
      {renderDeckInner(p, ctx, false)}
    </Box>
  );
}

export function CardDeck(props: CardDeckProps): ReactElement {
  const [innerFaceUp, setFaceUp] = React.useState(Boolean(props.defaultFaceUp));
  const faceUp = cardDeckState.resolveFaceUp(props, innerFaceUp);
  const layers = cardZoneMath.buildStackLayers(
    props.count,
    cardDeckState.resolveVariant(props),
    cardDeckState.resolveMaxLayers(props)
  );
  const ctx: DeckStateCtx = { layers, faceUp, setFaceUp };
  return cardDeckState.isInteractive(props)
    ? renderInteractiveDeck(props, ctx)
    : renderStaticDeck(props, ctx);
}
