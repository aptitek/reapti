import type { ReactNode } from 'react';
import { CARD_DRAG_MIME } from './card-hand-state';
import {
  cardZoneMath,
  type CardDropZoneLayout,
  type CardDropZoneStatus,
  type CardDropZoneVariant,
  type CardItem,
  type CardZoneBaseProps,
} from './card-zone-math';

type CardDropZoneDragEvent = Readonly<{
  preventDefault?: () => void;
  dataTransfer?: Readonly<{
    getData: (type: string) => string;
    dropEffect?: string;
  }> | null;
}>;

type CardDropZoneKeyEvent = Readonly<{
  key: string;
  preventDefault?: () => void;
}>;

export interface CardDropZoneProps extends CardZoneBaseProps {
  readonly zoneId?: string;
  readonly cards?: readonly CardItem[];
  readonly maxCards?: number;
  readonly variant?: CardDropZoneVariant;
  readonly layout?: CardDropZoneLayout;
  readonly status?: CardDropZoneStatus;
  readonly label?: string;
  readonly placeholder?: ReactNode;
  readonly disabled?: boolean;
  readonly canDrop?: (cardId: string) => boolean;
  readonly onCardDrop?: (cardId: string, zoneId: string) => void;
  readonly onZoneActivate?: (zoneId: string) => void;
}

type DropDragState = 'none' | 'valid' | 'invalid';

const resolveZoneId = (p: CardDropZoneProps): string =>
  p.zoneId ?? p.id ?? 'drop-zone';
const resolveVariant = (p: CardDropZoneProps): CardDropZoneVariant =>
  p.variant ?? 'outlined';
const resolveLayout = (p: CardDropZoneProps): CardDropZoneLayout =>
  p.layout ?? 'stack';
const resolveCards = (p: CardDropZoneProps): readonly CardItem[] =>
  p.cards ?? [];

function hasCapacity(p: CardDropZoneProps): boolean {
  if (p.disabled) return false;
  if (p.maxCards === undefined) return true;
  return resolveCards(p).length < p.maxCards;
}

function readDraggedCardId(ev: CardDropZoneDragEvent): string {
  const dt = ev.dataTransfer;
  if (!dt) return '';
  return dt.getData(CARD_DRAG_MIME) || dt.getData('text/plain');
}

function checkPredicate(
  canDrop: ((id: string) => boolean) | undefined,
  cardId: string
): boolean {
  if (!canDrop || !cardId) return true;
  return canDrop(cardId);
}

function isDropAllowed(p: CardDropZoneProps, cardId: string): boolean {
  if (!hasCapacity(p)) return false;
  return checkPredicate(p.canDrop, cardId);
}

function resolveFallbackStatus(
  p: CardDropZoneProps,
  dragState: DropDragState
): CardDropZoneStatus {
  if (dragState !== 'none') return dragState;
  return resolveCards(p).length > 0 ? 'occupied' : 'idle';
}

function resolveStatus(
  p: CardDropZoneProps,
  dragState: DropDragState
): CardDropZoneStatus {
  return p.status ?? resolveFallbackStatus(p, dragState);
}

function handleDragOver(
  p: CardDropZoneProps,
  ev: CardDropZoneDragEvent,
  setDragState: (s: DropDragState) => void
): void {
  ev.preventDefault?.();
  const cardId = readDraggedCardId(ev);
  setDragState(isDropAllowed(p, cardId) ? 'valid' : 'invalid');
}

const invokeDrop = (p: CardDropZoneProps, cardId: string): void => {
  if (p.onCardDrop) p.onCardDrop(cardId, resolveZoneId(p));
};

function commitDrop(p: CardDropZoneProps, cardId: string): void {
  if (cardId && isDropAllowed(p, cardId)) invokeDrop(p, cardId);
}

function handleDrop(
  p: CardDropZoneProps,
  ev: CardDropZoneDragEvent,
  setDragState: (s: DropDragState) => void
): void {
  ev.preventDefault?.();
  setDragState('none');
  commitDrop(p, readDraggedCardId(ev));
}

type ZoneFlipCtx = Readonly<{
  flippedIds: readonly string[];
  setFlipped: (ids: readonly string[]) => void;
}>;

const resolveTopCard = (p: CardDropZoneProps): CardItem | null => {
  const cards = resolveCards(p);
  return cards[cards.length - 1] ?? null;
};

const hasCardBack = (card: CardItem | null): boolean =>
  card !== null && card.backContent !== undefined;

const findFlippableTop = (p: CardDropZoneProps): CardItem | null => {
  if (!p.flipOnClick) return null;
  const top = resolveTopCard(p);
  return hasCardBack(top) ? top : null;
};

const commitTopFlip = (top: CardItem, ctx?: ZoneFlipCtx): void => {
  if (top.isFlipped === undefined && ctx) {
    ctx.setFlipped(cardZoneMath.toggleFlippedId(ctx.flippedIds, top.id));
  }
};

const notifyZoneFlip = (
  p: CardDropZoneProps,
  top: CardItem,
  ctx?: ZoneFlipCtx
): void => {
  const cur = ctx ? ctx.flippedIds : [];
  p.onCardFlip?.(top.id, !cardZoneMath.resolveCardFlipped(top, cur));
};

function flipTopZoneCard(p: CardDropZoneProps, ctx?: ZoneFlipCtx): void {
  const top = findFlippableTop(p);
  if (!top) return;
  commitTopFlip(top, ctx);
  notifyZoneFlip(p, top, ctx);
}

const invokeZoneActivate = (p: CardDropZoneProps): void => {
  if (p.onZoneActivate) p.onZoneActivate(resolveZoneId(p));
};

function handleZoneActivate(p: CardDropZoneProps, ctx?: ZoneFlipCtx): void {
  if (p.disabled) return;
  flipTopZoneCard(p, ctx);
  invokeZoneActivate(p);
}

function handleZoneKeyDown(
  p: CardDropZoneProps,
  ev: CardDropZoneKeyEvent,
  ctx?: ZoneFlipCtx
): void {
  if (!cardZoneMath.isActivationKey(ev.key)) return;
  ev.preventDefault?.();
  handleZoneActivate(p, ctx);
}

export const cardDropZoneState = {
  resolveZoneId,
  resolveVariant,
  resolveLayout,
  resolveCards,
  hasCapacity,
  readDraggedCardId,
  isDropAllowed,
  resolveStatus,
  handleDragOver,
  handleDrop,
  handleZoneActivate,
  handleZoneKeyDown,
} as const;
