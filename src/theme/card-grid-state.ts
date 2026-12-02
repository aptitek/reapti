import { cardZoneMath, type CardItem } from './card-zone-math';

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

export interface CardGridProps {
  readonly cards: readonly CardItem[];
  readonly title?: string;
  readonly columns?: number;
  readonly fullscreen?: boolean;
  readonly defaultFullscreen?: boolean;
  readonly allowFullscreen?: boolean;
  readonly onFullscreenChange?: (fullscreen: boolean) => void;
  readonly selectedIds?: readonly string[];
  readonly onCardSelect?: (cardId: string) => void;
  readonly ariaLabel?: string;
  readonly locale?: string;
  readonly id?: string;
  readonly className?: string;
  readonly dataTestId?: string;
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

function selectGridCard(p: CardGridProps, card: CardItem): void {
  if (!card.disabled) p.onCardSelect?.(card.id);
}

function handleGridCardKeyDown(
  p: CardGridProps,
  card: CardItem,
  ev: CardGridKeyEvent
): void {
  if (!cardZoneMath.isActivationKey(ev.key)) return;
  ev.preventDefault?.();
  selectGridCard(p, card);
}

export const cardGridState = {
  resolveAllowFullscreen,
  resolveSelectedIds,
  hasHeader,
  hasFixedCols,
  syncColumns,
  toggleFullscreen,
  closeFullscreenOnEscape,
  selectGridCard,
  handleGridCardKeyDown,
} as const;
