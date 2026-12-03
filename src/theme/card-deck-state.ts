import type { ReactNode } from 'react';
import { cardZoneMath, type CardDeckVariant } from './card-zone-math';
import type { FlipCardElevation, FlipCardProps } from './flip-card-motion';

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
  readonly defaultFaceUp?: boolean;
  readonly flipOnClick?: boolean;
  readonly onFaceUpChange?: (faceUp: boolean) => void;
  readonly topCard?: ReactNode;
  readonly backContent?: ReactNode;
  readonly ratio?: string | number;
  readonly elevation?: FlipCardElevation;
  readonly tiltStrength?: number;
  readonly showHolo?: boolean;
  readonly showHoloBack?: boolean;
  readonly showSheen?: boolean;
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
const resolveFaceUp = (p: CardDeckProps, innerFaceUp = false): boolean =>
  p.faceUp ?? innerFaceUp;
const resolveShowCount = (p: CardDeckProps): boolean => p.showCount !== false;
const resolveMaxLayers = (p: CardDeckProps): number => p.maxVisibleLayers ?? 5;
const canFlipTop = (p: CardDeckProps): boolean =>
  Boolean(p.flipOnClick) && p.topCard !== undefined;
const hasDrawOrFlip = (p: CardDeckProps): boolean =>
  Boolean(p.onDraw) || canFlipTop(p);

function isInteractive(p: CardDeckProps): boolean {
  if (p.disabled) return false;
  return p.count <= 0 ? Boolean(p.onEmptyClick) : hasDrawOrFlip(p);
}

const resolveTopFaces = (p: CardDeckProps, faceUp: boolean) => {
  if (p.topCard === undefined) {
    return {
      frontContent: p.backContent,
      backContent: undefined,
      isFlipped: false,
    };
  }
  return {
    frontContent: p.topCard,
    backContent: p.backContent,
    isFlipped: !faceUp,
  };
};

const resolveDeckRatio = (p: CardDeckProps) => p.ratio ?? '63/88';
const resolveDeckStyle = (p: CardDeckProps) => ({
  ratio: resolveDeckRatio(p),
  elevation: p.elevation ?? 3,
  tiltStrength: p.tiltStrength ?? 1,
});

function buildTopFlipProps(
  p: CardDeckProps,
  faceUp: boolean,
  testId: string
): FlipCardProps {
  const faces = resolveTopFaces(p, faceUp);
  const style = resolveDeckStyle(p);
  return {
    ...cardZoneMath.buildTabletopFlipProps(
      {
        id: testId,
        frontContent: faces.frontContent,
        backContent: faces.backContent,
        ratio: style.ratio,
        elevation: style.elevation,
        tiltStrength: style.tiltStrength,
        showHolo: p.showHolo,
        showHoloBack: p.showHoloBack,
        showSheen: p.showSheen,
        disabled: p.disabled,
      },
      { flipped: faces.isFlipped, locale: p.locale, testId }
    ),
    ariaLabel: undefined,
  };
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
const canFlipActiveDeck = (p: CardDeckProps): boolean =>
  canFlipTop(p) && p.count > 0;
const applyFaceUpState = (
  p: CardDeckProps,
  next: boolean,
  setFaceUp?: (n: boolean) => void
): void => {
  if (p.faceUp === undefined && setFaceUp) setFaceUp(next);
};

function commitDeckFlip(
  p: CardDeckProps,
  faceUp: boolean,
  setFaceUp?: (next: boolean) => void
): void {
  if (!canFlipActiveDeck(p)) return;
  const next = !faceUp;
  applyFaceUpState(p, next, setFaceUp);
  p.onFaceUpChange?.(next);
}

const invokeDeckAction = (p: CardDeckProps): void => {
  const fn = resolveDeckAction(p);
  if (fn) fn();
};

function triggerDeckAction(
  p: CardDeckProps,
  faceUp = false,
  setFaceUp?: (next: boolean) => void
): void {
  if (p.disabled) return;
  commitDeckFlip(p, faceUp, setFaceUp);
  invokeDeckAction(p);
}

const triggerFromCtx = (
  p: CardDeckProps,
  ctx?: Readonly<{ faceUp: boolean; setFaceUp: (next: boolean) => void }>
): void => triggerDeckAction(p, ctx?.faceUp, ctx?.setFaceUp);

function handleDeckKeyDown(
  p: CardDeckProps,
  ev: CardDeckKeyEvent,
  ctx?: Readonly<{ faceUp: boolean; setFaceUp: (next: boolean) => void }>
): void {
  if (!cardZoneMath.isActivationKey(ev.key)) return;
  ev.preventDefault?.();
  triggerFromCtx(p, ctx);
}

export const cardDeckState = {
  resolveVariant,
  resolveFaceUp,
  resolveShowCount,
  resolveMaxLayers,
  isInteractive,
  buildTopFlipProps,
  syncLayerTransform,
  triggerDeckAction,
  handleDeckKeyDown,
} as const;
