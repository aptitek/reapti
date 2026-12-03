import {
  cardZoneMath,
  type CardHandLayout,
  type CardItem,
  type CardSelectionMode,
} from './card-zone-math';

type CardSlotGeometry = ReturnType<typeof cardZoneMath.computeFanSlot>;

type CardHandHost = Readonly<{
  style?: Readonly<{ setProperty: (name: string, value: string) => void }>;
  focus?: () => void;
  closest?: (selector: string) => CardHandContainerHost | null;
}>;

type CardHandContainerHost = Readonly<{
  querySelector?: (selector: string) => CardHandHost | null;
}>;

type CardHandKeyEvent = Readonly<{
  key: string;
  preventDefault?: () => void;
  currentTarget?: CardHandHost | null;
}>;

type CardHandDragEvent = Readonly<{
  dataTransfer?: Readonly<{
    setData: (type: string, value: string) => void;
    effectAllowed?: string;
  }> | null;
}>;

export interface CardHandProps {
  readonly cards: readonly CardItem[];
  readonly layout?: CardHandLayout;
  readonly selectionMode?: CardSelectionMode;
  readonly selectedIds?: readonly string[];
  readonly defaultSelectedIds?: readonly string[];
  readonly onSelectionChange?: (selectedIds: readonly string[]) => void;
  readonly onCardActivate?: (cardId: string) => void;
  readonly flipOnClick?: boolean;
  readonly onCardFlip?: (cardId: string, isFlipped: boolean) => void;
  readonly tiltStrength?: number;
  readonly fanSpreadDeg?: number;
  readonly draggable?: boolean;
  readonly ariaLabel?: string;
  readonly locale?: string;
  readonly id?: string;
  readonly className?: string;
  readonly dataTestId?: string;
}

interface CardHandRuntime {
  readonly selectedIds: readonly string[];
  readonly flippedIds: readonly string[];
  readonly focusedIndex: number;
  readonly activeIndex: number;
  readonly setSelected: (ids: readonly string[]) => void;
  readonly setFlipped: (ids: readonly string[]) => void;
  readonly setFocused: (idx: number) => void;
  readonly setHovered: (idx: number) => void;
}

export const CARD_DRAG_MIME = 'application/x-reapti-card';

const resolveLayout = (p: CardHandProps): CardHandLayout => p.layout ?? 'fan';
const resolveMode = (p: CardHandProps): CardSelectionMode =>
  p.selectionMode ?? 'single';
const resolveSpread = (p: CardHandProps): number => p.fanSpreadDeg ?? 32;
const resolveFocusIdx = (idx: number, len: number): number =>
  len <= 0 ? -1 : Math.min(Math.max(0, idx), len - 1);
const isDraggable = (p: CardHandProps, card: CardItem): boolean =>
  Boolean(p.draggable) && !card.disabled;

function syncSlotGeometry(
  host: CardHandHost | null,
  geo: CardSlotGeometry
): void {
  if (!host?.style) return;
  host.style.setProperty('--ch-rot', `${geo.rotateDeg}deg`);
  host.style.setProperty('--ch-tx', `${geo.offsetX}px`);
  host.style.setProperty('--ch-ty', `${geo.offsetY}px`);
  host.style.setProperty('--ch-z', String(geo.zIndex));
}

function findRootContainer(
  current: CardHandHost | null | undefined
): CardHandContainerHost | null {
  return current?.closest ? current.closest('[data-card-hand="true"]') : null;
}

const querySlot = (
  root: CardHandContainerHost | null,
  nextIndex: number
): CardHandHost | null =>
  root?.querySelector
    ? root.querySelector(`[data-card-index="${nextIndex}"]`)
    : null;

function focusCardAt(
  current: CardHandHost | null | undefined,
  nextIndex: number
): void {
  const target = querySlot(findRootContainer(current), nextIndex);
  target?.focus?.();
}

function commitSelection(
  props: CardHandProps,
  rt: CardHandRuntime,
  next: readonly string[]
): void {
  if (props.selectedIds === undefined) rt.setSelected(next);
  props.onSelectionChange?.(next);
}

const canFlipCard = (props: CardHandProps, card: CardItem): boolean =>
  Boolean(props.flipOnClick) && card.backContent !== undefined;

const commitFlipIds = (rt: CardHandRuntime, card: CardItem): void => {
  if (card.isFlipped === undefined) {
    rt.setFlipped(cardZoneMath.toggleFlippedId(rt.flippedIds, card.id));
  }
};

function toggleCardFlip(
  props: CardHandProps,
  rt: CardHandRuntime,
  card: CardItem
): void {
  if (!canFlipCard(props, card)) return;
  commitFlipIds(rt, card);
  props.onCardFlip?.(
    card.id,
    !cardZoneMath.resolveCardFlipped(card, rt.flippedIds)
  );
}

function selectCard(
  props: CardHandProps,
  rt: CardHandRuntime,
  card: CardItem
): void {
  if (card.disabled) return;
  const next = cardZoneMath.toggleSelectionId(
    rt.selectedIds,
    card.id,
    resolveMode(props)
  );
  commitSelection(props, rt, next);
  toggleCardFlip(props, rt, card);
  props.onCardActivate?.(card.id);
}

function handleEscape(
  props: CardHandProps,
  rt: CardHandRuntime,
  ev: CardHandKeyEvent
): void {
  ev.preventDefault?.();
  if (rt.selectedIds.length > 0) commitSelection(props, rt, []);
}

const isIndexChanged = (next: number, current: number): boolean =>
  next >= 0 && next !== current;

function moveFocusByKey(
  props: CardHandProps,
  rt: CardHandRuntime,
  ctx: Readonly<{ index: number; ev: CardHandKeyEvent }>
): void {
  const next = cardZoneMath.resolveHandNavIndex(
    ctx.ev.key,
    ctx.index,
    props.cards.length
  );
  if (!isIndexChanged(next, ctx.index)) return;
  ctx.ev.preventDefault?.();
  rt.setFocused(next);
  focusCardAt(ctx.ev.currentTarget, next);
}

function handleActionOrNav(
  props: CardHandProps,
  rt: CardHandRuntime,
  ctx: Readonly<{ card: CardItem; index: number; ev: CardHandKeyEvent }>
): void {
  if (!cardZoneMath.isActivationKey(ctx.ev.key)) {
    return moveFocusByKey(props, rt, ctx);
  }
  ctx.ev.preventDefault?.();
  selectCard(props, rt, ctx.card);
}

function handleCardKeyDown(
  props: CardHandProps,
  rt: CardHandRuntime,
  ctx: Readonly<{ card: CardItem; index: number; ev: CardHandKeyEvent }>
): void {
  if (ctx.ev.key === 'Escape') return handleEscape(props, rt, ctx.ev);
  handleActionOrNav(props, rt, ctx);
}

function handleCardDragStart(card: CardItem, ev: CardHandDragEvent): void {
  if (card.disabled || !ev.dataTransfer) return;
  ev.dataTransfer.setData(CARD_DRAG_MIME, card.id);
  ev.dataTransfer.setData('text/plain', card.id);
}

export const cardHandState = {
  resolveLayout,
  resolveMode,
  resolveSpread,
  resolveFocusIdx,
  isDraggable,
  syncSlotGeometry,
  selectCard,
  handleCardKeyDown,
  handleCardDragStart,
} as const;
