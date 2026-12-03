import {
  cardZoneMath,
  type CardItem,
  type CardZoneBaseProps,
} from './card-zone-math';

type CardGridHost = Readonly<{
  style?: Readonly<{
    setProperty: (name: string, value: string) => void;
    removeProperty?: (name: string) => string;
  }>;
}>;

type CardGridKeyEvent = Readonly<{
  key: string;
  preventDefault?: () => void;
}>;

export interface CardGridProps extends CardZoneBaseProps {
  readonly cards: readonly CardItem[];
  readonly title?: string;
  readonly columns?: number;
  readonly fullscreen?: boolean;
  readonly defaultFullscreen?: boolean;
  readonly allowFullscreen?: boolean;
  readonly onFullscreenChange?: (fullscreen: boolean) => void;
  readonly selectedIds?: readonly string[];
  readonly onCardSelect?: (cardId: string) => void;
}

const resolveAllowFullscreen = (p: CardGridProps): boolean =>
  p.allowFullscreen !== false;
const resolveSelectedIds = (p: CardGridProps): readonly string[] =>
  p.selectedIds ?? [];
const hasHeader = (p: CardGridProps): boolean =>
  Boolean(p.title) || resolveAllowFullscreen(p);
const hasFixedCols = (p: CardGridProps): boolean =>
  Boolean(p.columns && p.columns > 0);
const formatColumnCount = (columns?: number): string | null =>
  columns !== undefined && columns > 0 ? String(Math.floor(columns)) : null;

function applyColumnVar(
  st: NonNullable<CardGridHost['style']>,
  val: string | null
): void {
  if (val) return st.setProperty('--cg-cols', val);
  st.removeProperty?.('--cg-cols');
}

function syncColumns(host: CardGridHost | null, columns?: number): void {
  if (host?.style) applyColumnVar(host.style, formatColumnCount(columns));
}

function toggleFullscreen(
  p: CardGridProps,
  current: boolean,
  setInner: (next: boolean) => void
): void {
  const next = !current;
  if (p.fullscreen === undefined) setInner(next);
  p.onFullscreenChange?.(next);
}

const isEscapeClose = (fullscreen: boolean, key: string): boolean =>
  fullscreen && key === 'Escape';

function closeFullscreenOnEscape(
  p: CardGridProps,
  ctx: Readonly<{
    fullscreen: boolean;
    ev: CardGridKeyEvent;
    setInner: (next: boolean) => void;
  }>
): void {
  if (!isEscapeClose(ctx.fullscreen, ctx.ev.key)) return;
  ctx.ev.preventDefault?.();
  toggleFullscreen(p, true, ctx.setInner);
}

type GridFlipCtx = Readonly<{
  flippedIds: readonly string[];
  setFlipped: (ids: readonly string[]) => void;
}>;

const canFlipGridCard = (p: CardGridProps, card: CardItem): boolean =>
  Boolean(p.flipOnClick) && card.backContent !== undefined;

const commitGridFlip = (card: CardItem, ctx?: GridFlipCtx): void => {
  if (card.isFlipped === undefined && ctx) {
    ctx.setFlipped(cardZoneMath.toggleFlippedId(ctx.flippedIds, card.id));
  }
};

const notifyGridFlip = (
  p: CardGridProps,
  card: CardItem,
  ctx?: GridFlipCtx
): void => {
  const cur = ctx ? ctx.flippedIds : [];
  p.onCardFlip?.(card.id, !cardZoneMath.resolveCardFlipped(card, cur));
};

function flipGridCard(
  p: CardGridProps,
  card: CardItem,
  ctx?: GridFlipCtx
): void {
  if (!canFlipGridCard(p, card)) return;
  commitGridFlip(card, ctx);
  notifyGridFlip(p, card, ctx);
}

function selectGridCard(
  p: CardGridProps,
  card: CardItem,
  ctx?: GridFlipCtx
): void {
  if (card.disabled) return;
  flipGridCard(p, card, ctx);
  p.onCardSelect?.(card.id);
}

const toGridFlipCtx = (
  ctx: Readonly<{
    flippedIds?: readonly string[];
    setFlipped?: (ids: readonly string[]) => void;
  }>
): GridFlipCtx | undefined =>
  ctx.setFlipped
    ? { flippedIds: ctx.flippedIds ?? [], setFlipped: ctx.setFlipped }
    : undefined;

function handleGridCardKeyDown(
  p: CardGridProps,
  card: CardItem,
  ctx: Readonly<{
    ev: CardGridKeyEvent;
    flippedIds?: readonly string[];
    setFlipped?: (ids: readonly string[]) => void;
  }>
): void {
  if (!cardZoneMath.isActivationKey(ctx.ev.key)) return;
  ctx.ev.preventDefault?.();
  selectGridCard(p, card, toGridFlipCtx(ctx));
}

const isCellInteractive = (p: CardGridProps, card: CardItem): boolean =>
  !card.disabled && (Boolean(p.onCardSelect) || Boolean(p.flipOnClick));

const FS_META = {
  true: {
    key: 'cardGridFullscreenClose',
    icon: 'close_fullscreen',
    role: 'dialog',
    modal: 'true',
  },
  false: {
    key: 'cardGridFullscreenOpen',
    icon: 'open_in_full',
    role: 'region',
    modal: undefined,
  },
} as const;

const resolveFsMeta = (fs: boolean) => FS_META[fs ? 'true' : 'false'];

const createEscHandler = (
  p: CardGridProps,
  fs: boolean,
  setInner: (n: boolean) => void
) =>
  fs
    ? (ev: CardGridKeyEvent) =>
        closeFullscreenOnEscape(p, { fullscreen: fs, ev, setInner })
    : undefined;

export const cardGridState = {
  resolveAllowFullscreen,
  resolveSelectedIds,
  hasHeader,
  hasFixedCols,
  isCellInteractive,
  resolveFsMeta,
  createEscHandler,
  syncColumns,
  toggleFullscreen,
  closeFullscreenOnEscape,
  selectGridCard,
  handleGridCardKeyDown,
} as const;
