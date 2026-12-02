import type { ReactNode } from 'react';
import { cardZoneMath, type CardDeckVariant } from './card-zone-math';

type CardStackLayer = ReturnType<typeof cardZoneMath.computeStackLayer>;

type CardDeckHost = Readonly<{
  style?: Readonly<{ setProperty: (name: string, value: string) => void }>;
}>;

type CardDeckKeyEvent = Readonly<{
  key: string;
  preventDefault?: () => void;
}>;

export interface CardDeckProps {
  readonly count: number;
  readonly faceUp?: boolean;
  readonly topCard?: ReactNode;
  readonly backContent?: ReactNode;
  readonly variant?: CardDeckVariant;
  readonly maxVisibleLayers?: number;
  readonly showCount?: boolean;
  readonly disabled?: boolean;
  readonly onDraw?: () => void;
  readonly onEmptyClick?: () => void;
  readonly ariaLabel?: string;
  readonly locale?: string;
  readonly id?: string;
  readonly className?: string;
  readonly dataTestId?: string;
}

const resolveVariant = (p: CardDeckProps): CardDeckVariant =>
  p.variant ?? 'neat';
const resolveFaceUp = (p: CardDeckProps): boolean => Boolean(p.faceUp);
const resolveShowCount = (p: CardDeckProps): boolean => p.showCount !== false;
const resolveMaxLayers = (p: CardDeckProps): number => p.maxVisibleLayers ?? 5;

function isInteractive(p: CardDeckProps): boolean {
  if (p.disabled) return false;
  return p.count > 0 ? Boolean(p.onDraw) : Boolean(p.onEmptyClick);
}

function syncLayerTransform(
  host: CardDeckHost | null,
  layer: CardStackLayer
): void {
  if (!host?.style) return;
  host.style.setProperty('--cd-tx', `${layer.offsetX}px`);
  host.style.setProperty('--cd-ty', `${layer.offsetY}px`);
  host.style.setProperty('--cd-rot', `${layer.rotateDeg}deg`);
  host.style.setProperty('--cd-z', String(layer.index + 1));
}

const resolveDeckAction = (p: CardDeckProps) =>
  p.count > 0 ? p.onDraw : p.onEmptyClick;

function triggerDeckAction(p: CardDeckProps): void {
  if (p.disabled) return;
  resolveDeckAction(p)?.();
}

function handleDeckKeyDown(p: CardDeckProps, ev: CardDeckKeyEvent): void {
  if (!cardZoneMath.isActivationKey(ev.key)) return;
  ev.preventDefault?.();
  triggerDeckAction(p);
}

export const cardDeckState = {
  resolveVariant,
  resolveFaceUp,
  resolveShowCount,
  resolveMaxLayers,
  isInteractive,
  syncLayerTransform,
  triggerDeckAction,
  handleDeckKeyDown,
} as const;
