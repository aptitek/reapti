import type { ReactElement } from 'react';
import { Box } from 'styled-system/jsx';
import { resolveCardTabletopString } from '../../i18n/card-tabletop-strings';
import { cardDeckState, type CardDeckProps } from '../../theme/card-deck-state';
import { cardZoneMath } from '../../theme/card-zone-math';

type CardStackLayer = ReturnType<typeof cardZoneMath.computeStackLayer>;

const resolveRootCls = (x?: string) => (x ? `card_deck ${x}` : 'card_deck');
const resolveTestId = (p: CardDeckProps) => p.dataTestId ?? 'card-deck';

const resolveCountAria = (p: CardDeckProps): string => {
  const key = cardDeckState.resolveFaceUp(p)
    ? 'cardDeckFaceUp'
    : 'cardDeckLabel';
  return `${resolveCardTabletopString(p.locale, key)} (${p.count})`;
};

function resolveAria(p: CardDeckProps): string {
  if (p.ariaLabel) return p.ariaLabel;
  if (p.count <= 0) return resolveCardTabletopString(p.locale, 'cardDeckEmpty');
  return resolveCountAria(p);
}

const isTopFaceUp = (p: CardDeckProps, isTop: boolean): boolean =>
  isTop && cardDeckState.resolveFaceUp(p) && p.topCard !== undefined;
const layerCls = (isTop: boolean): string =>
  isTop ? 'card_deck_layer card_deck_top' : 'card_deck_layer';
const layerTid = (tid: string, idx: number, isTop: boolean): string =>
  isTop ? `${tid}-top` : `${tid}-layer-${String(idx)}`;

function buildLayerAttrs(
  p: CardDeckProps,
  layer: CardStackLayer,
  isTop: boolean
) {
  const showFront = isTopFaceUp(p, isTop);
  return {
    showFront,
    cls: layerCls(isTop),
    testId: layerTid(resolveTestId(p), layer.index, isTop),
    ariaHidden: isTop ? undefined : ('true' as const),
    content: showFront ? p.topCard : p.backContent,
  };
}

function renderLayer(
  p: CardDeckProps,
  layer: CardStackLayer,
  isTop: boolean
): ReactElement {
  const spec = buildLayerAttrs(p, layer, isTop);
  return (
    <Box
      key={layer.index}
      ref={(el) => cardDeckState.syncLayerTransform(el, layer)}
      className={spec.cls}
      data-top={String(isTop)}
      data-face-up={String(spec.showFront)}
      data-testid={spec.testId}
      aria-hidden={spec.ariaHidden}
    >
      {spec.content}
    </Box>
  );
}

const renderDeckStack = (
  p: CardDeckProps,
  layers: readonly CardStackLayer[]
) => (
  <Box className="card_deck_stack">
    {layers.length > 0 ? (
      layers.map((layer, idx) =>
        renderLayer(p, layer, idx === layers.length - 1)
      )
    ) : (
      <Box
        className="card_deck_empty"
        data-testid={`${resolveTestId(p)}-empty`}
      >
        {resolveCardTabletopString(p.locale, 'cardDeckEmpty')}
      </Box>
    )}
  </Box>
);

function renderDeckInner(
  p: CardDeckProps,
  layers: readonly CardStackLayer[],
  withSrLabel: boolean
): ReactElement {
  return (
    <>
      {withSrLabel ? (
        <Box className="card_sr_only">{resolveAria(p)}</Box>
      ) : null}
      {renderDeckStack(p, layers)}
      {cardDeckState.resolveShowCount(p) ? (
        <Box
          className="card_deck_badge"
          data-testid={`${resolveTestId(p)}-count`}
        >
          {p.count}
        </Box>
      ) : null}
    </>
  );
}

function renderInteractiveDeck(
  p: CardDeckProps,
  layers: readonly CardStackLayer[]
): ReactElement {
  return (
    <Box
      id={p.id}
      className={resolveRootCls(p.className)}
      role="button"
      tabIndex={0}
      aria-disabled={Boolean(p.disabled)}
      data-variant={cardDeckState.resolveVariant(p)}
      data-face-up={String(cardDeckState.resolveFaceUp(p))}
      data-count={String(p.count)}
      data-interactive="true"
      data-testid={resolveTestId(p)}
      onClick={() => cardDeckState.triggerDeckAction(p)}
      onKeyDown={(ev) => cardDeckState.handleDeckKeyDown(p, ev)}
    >
      {renderDeckInner(p, layers, true)}
    </Box>
  );
}

function renderStaticDeck(
  p: CardDeckProps,
  layers: readonly CardStackLayer[]
): ReactElement {
  return (
    <Box
      id={p.id}
      className={resolveRootCls(p.className)}
      role="region"
      aria-label={resolveAria(p)}
      data-variant={cardDeckState.resolveVariant(p)}
      data-face-up={String(cardDeckState.resolveFaceUp(p))}
      data-count={String(p.count)}
      data-interactive="false"
      data-testid={resolveTestId(p)}
    >
      {renderDeckInner(p, layers, false)}
    </Box>
  );
}

export function CardDeck(props: CardDeckProps): ReactElement {
  const layers = cardZoneMath.buildStackLayers(
    props.count,
    cardDeckState.resolveVariant(props),
    cardDeckState.resolveMaxLayers(props)
  );
  return cardDeckState.isInteractive(props)
    ? renderInteractiveDeck(props, layers)
    : renderStaticDeck(props, layers);
}
