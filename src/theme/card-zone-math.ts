import type { ReactNode } from 'react';
import type { FlipCardElevation, FlipCardProps } from './flip-card-motion';

export type CardHandLayout = 'fan' | 'linear' | 'compact';
export type CardSelectionMode = 'single' | 'multiple';
export type CardDeckVariant = 'neat' | 'cascaded' | 'messy';
export type CardDropZoneVariant = 'outlined' | 'tonal' | 'elevated';
export type CardDropZoneLayout = 'stack' | 'cascade' | 'row';
export type CardDropZoneStatus =
  'idle' | 'active' | 'valid' | 'invalid' | 'occupied';

export interface CardZoneBaseProps {
  readonly flipOnClick?: boolean;
  readonly onCardFlip?: (cardId: string, isFlipped: boolean) => void;
  readonly tiltStrength?: number;
  readonly ariaLabel?: string;
  readonly locale?: string;
  readonly id?: string;
  readonly className?: string;
  readonly dataTestId?: string;
}

export interface CardItem {
  readonly id: string;
  readonly label: string;
  readonly frontContent?: ReactNode;
  readonly backContent?: ReactNode;
  readonly content?: ReactNode;
  readonly isFlipped?: boolean;
  readonly defaultFlipped?: boolean;
  readonly ratio?: string | number;
  readonly elevation?: FlipCardElevation;
  readonly tiltStrength?: number;
  readonly showHolo?: boolean;
  readonly showHoloBack?: boolean;
  readonly holoMaskImage?: string;
  readonly holoMaskImageBack?: string;
  readonly showSheen?: boolean;
  readonly shineBorder?: boolean;
  readonly shineBorderWidth?: number;
  readonly shineDuration?: number;
  readonly isTransparent?: boolean;
  readonly disabled?: boolean;
}

interface CardSlotGeometry {
  readonly rotateDeg: number;
  readonly offsetX: number;
  readonly offsetY: number;
  readonly zIndex: number;
}

interface CardStackLayer {
  readonly index: number;
  readonly offsetX: number;
  readonly offsetY: number;
  readonly rotateDeg: number;
}

const NAV_DELTAS: Readonly<Record<string, number>> = {
  ArrowRight: 1,
  ArrowDown: 1,
  ArrowLeft: -1,
  ArrowUp: -1,
};

const round2 = (v: number): number => {
  const rounded = Math.round(v * 100) / 100;
  return rounded === 0 ? 0 : rounded;
};
const clamp = (v: number, lo: number, hi: number): number =>
  Math.max(lo, Math.min(hi, v));
const isActivationKey = (key: string): boolean =>
  key === 'Enter' || key === ' ';

function computeNormalizedPos(index: number, count: number): number {
  if (count <= 1) return 0;
  return (index / (count - 1)) * 2 - 1;
}

const signShift = (index: number, active: number, spreadPx: number): number =>
  index < active ? -spreadPx : spreadPx;

function computeHoverShift(
  index: number,
  activeIndex: number,
  spreadPx: number
): number {
  if (activeIndex < 0 || index === activeIndex) return 0;
  return signShift(index, activeIndex, spreadPx);
}

function computeFanArc(
  norm: number,
  layout: CardHandLayout,
  maxSpreadDeg: number
): Readonly<{ rotateDeg: number; offsetY: number }> {
  if (layout !== 'fan') return { rotateDeg: 0, offsetY: 0 };
  const spread = clamp(maxSpreadDeg, 0, 60);
  return {
    rotateDeg: round2(norm * (spread / 2)),
    offsetY: round2(norm * norm * 28),
  };
}

function computeFanSlot(
  index: number,
  count: number,
  opts: Readonly<{
    layout: CardHandLayout;
    maxSpreadDeg: number;
    activeIndex: number;
  }>
): CardSlotGeometry {
  const norm = computeNormalizedPos(index, count);
  const arc = computeFanArc(norm, opts.layout, opts.maxSpreadDeg);
  const shiftX = computeHoverShift(index, opts.activeIndex, 22);
  return {
    rotateDeg: arc.rotateDeg,
    offsetX: round2(shiftX),
    offsetY: arc.offsetY,
    zIndex: index === opts.activeIndex ? count + 10 : index + 1,
  };
}

function resolveVisibleLayers(count: number, maxLayers = 5): number {
  if (count <= 0) return 0;
  return clamp(count, 1, Math.max(1, maxLayers));
}

function computeStackLayer(
  layerIndex: number,
  variant: CardDeckVariant
): CardStackLayer {
  if (variant === 'cascaded') {
    return {
      index: layerIndex,
      offsetX: round2(layerIndex * 4),
      offsetY: round2(-layerIndex * 3),
      rotateDeg: 0,
    };
  }
  if (variant === 'messy') {
    const angle = round2(Math.sin(layerIndex * 2.4 + 0.7) * 5.5);
    const dx = round2(Math.cos(layerIndex * 1.9) * 4);
    const dy = round2(-layerIndex * 2 + Math.sin(layerIndex * 1.3) * 2);
    return { index: layerIndex, offsetX: dx, offsetY: dy, rotateDeg: angle };
  }
  return {
    index: layerIndex,
    offsetX: round2(layerIndex * 1.5),
    offsetY: round2(-layerIndex * 2),
    rotateDeg: 0,
  };
}

function buildStackLayers(
  count: number,
  variant: CardDeckVariant,
  maxLayers = 5
): readonly CardStackLayer[] {
  const visible = resolveVisibleLayers(count, maxLayers);
  return Array.from({ length: visible }, (_, i) =>
    computeStackLayer(i, variant)
  );
}

function resolveEdgeIndex(key: string, count: number): number | null {
  if (key === 'Home') return 0;
  if (key === 'End') return count - 1;
  return null;
}

const stepWrappedIndex = (
  key: string,
  currentIndex: number,
  count: number
): number => (currentIndex + (NAV_DELTAS[key] ?? 0) + count) % count;

function resolveHandNavIndex(
  key: string,
  currentIndex: number,
  count: number
): number {
  if (count <= 0) return -1;
  const edge = resolveEdgeIndex(key, count);
  return edge ?? stepWrappedIndex(key, currentIndex, count);
}

const toggleMultipleId = (selected: readonly string[], id: string) =>
  selected.includes(id)
    ? selected.filter((item) => item !== id)
    : [...selected, id];
const toggleSelectionId = (
  selected: readonly string[],
  id: string,
  mode: CardSelectionMode
): readonly string[] =>
  mode === 'multiple'
    ? toggleMultipleId(selected, id)
    : selected.includes(id)
      ? []
      : [id];
const toggleFlippedId = (flippedIds: readonly string[], id: string) =>
  toggleMultipleId(flippedIds, id);
const collectDefaultFlippedIds = (cards: readonly CardItem[]) =>
  cards.filter((c) => Boolean(c.defaultFlipped)).map((c) => c.id);
const resolveCardFlipped = (card: CardItem, flippedIds: readonly string[]) =>
  card.isFlipped !== undefined ? card.isFlipped : flippedIds.includes(card.id);

const resolveTiltStrength = (cardTilt?: number, groupTilt?: number): number =>
  cardTilt ?? groupTilt ?? 1;

const buildHoloFields = (card: CardItem) => ({
  showHolo: card.showHolo,
  showHoloBack: card.showHoloBack,
  holoMaskImage: card.holoMaskImage,
  holoMaskImageBack: card.holoMaskImageBack,
  showSheen: card.showSheen,
  shineBorder: card.shineBorder,
  shineBorderWidth: card.shineBorderWidth,
  shineDuration: card.shineDuration,
  isTransparent: card.isTransparent,
});

const resolveCardRatio = (card: CardItem) => card.ratio ?? '63/88';
const buildCoreFlipFields = (card: CardItem) => ({
  frontContent: card.frontContent ?? card.content,
  backContent: card.backContent,
  ratio: resolveCardRatio(card),
  elevation: card.elevation ?? 3,
});
type TabletopFlipOpts = Readonly<{
  flipped: boolean;
  tiltStrength?: number;
  locale?: string;
  testId: string;
}>;
function buildTabletopFlipProps(
  card: CardItem,
  opts: TabletopFlipOpts
): FlipCardProps {
  return {
    ...buildCoreFlipFields(card),
    ...buildHoloFields(card),
    isFlipped: opts.flipped,
    tiltStrength: resolveTiltStrength(card.tiltStrength, opts.tiltStrength),
    interactive: !card.disabled,
    flipOnClick: false,
    ariaLabel: card.label,
    locale: opts.locale,
    dataTestId: opts.testId,
  };
}

export const cardZoneMath = {
  isActivationKey,
  computeNormalizedPos,
  computeHoverShift,
  computeFanSlot,
  resolveVisibleLayers,
  computeStackLayer,
  buildStackLayers,
  resolveHandNavIndex,
  toggleSelectionId,
  toggleFlippedId,
  collectDefaultFlippedIds,
  resolveCardFlipped,
  buildTabletopFlipProps,
} as const;
