import type { ReactNode } from 'react';
import type { SemanticColorToken } from '../tokens/md3';
import type { FancyBorderRadius } from './fancy-border-style';

export type FlipCardElevation = 0 | 1 | 2 | 3 | 4 | 5;
export type FlipCardSize = 'nano' | 'medium' | 'full';
export type FlipCardFinish = 'cosmic' | 'filigree' | 'holo' | 'clean';

export type FlipCardRect = Readonly<
  Record<'left' | 'top' | 'width' | 'height', number>
>;

export type FlipCardHost = Readonly<{
  getBoundingClientRect?: () => FlipCardRect;
  getAttribute?: (name: string) => string | null;
  setAttribute?: (name: string, value: string) => void;
  querySelector?: (sel: string) => Readonly<{
    classList?: Readonly<{ toggle: (t: string, f?: boolean) => boolean }>;
  }> | null;
  style?: Readonly<{
    setProperty: (name: string, value: string) => void;
    removeProperty?: (name: string) => string;
  }>;
}>;

type HostEvt = Readonly<{ currentTarget?: FlipCardHost | null }>;
export type FlipCardPointerEvent = HostEvt &
  Readonly<{ clientX: number; clientY: number }>;
export type FlipCardClickEvent = HostEvt & Readonly<{ target?: unknown }>;
export type FlipCardKeyEvent = HostEvt &
  Readonly<{ key: string; preventDefault?: () => void }>;

type FlipCardBoolKey =
  | 'isFlipped'
  | 'defaultFlipped'
  | 'interactive'
  | 'flipOnClick'
  | 'showHolo'
  | 'showHoloBack'
  | 'showSheen'
  | 'shineBorder'
  | 'isTransparent';

type FlipCardStrKey =
  | 'holoMaskImage'
  | 'holoMaskImageBack'
  | 'ariaLabel'
  | 'locale'
  | 'id'
  | 'className'
  | 'dataTestId';

export type FlipCardProps = Readonly<
  Partial<Record<FlipCardBoolKey, boolean>>
> &
  Readonly<Partial<Record<FlipCardStrKey, string>>> & {
    readonly frontContent: ReactNode;
    readonly backContent?: ReactNode;
    readonly onFlip?: (isFlipped: boolean) => void;
    readonly ratio?: string | number;
    readonly aspectRatio?: string | number;
    readonly size?: FlipCardSize;
    readonly finish?: FlipCardFinish;
    readonly backFinish?: FlipCardFinish;
    readonly tiltStrength?: number;
    readonly shineBorderWidth?: number;
    readonly shineDuration?: number;
    readonly shineColors?: readonly SemanticColorToken[];
    readonly elevation?: FlipCardElevation;
  };

const FINISH_FLAGS = {
  cosmic: { filigree: true, holo: true },
  filigree: { filigree: true, holo: false },
  holo: { filigree: false, holo: true },
  clean: { filigree: false, holo: false },
} as const;

const SIZE_RADIUS: Readonly<Record<FlipCardSize, FancyBorderRadius>> = {
  nano: 'small',
  medium: 'medium',
  full: 'large',
};

export const resolveFlipCardFinish = (finish?: FlipCardFinish) =>
  finish ? FINISH_FLAGS[finish] : FINISH_FLAGS.clean;

export const resolveFlipCardRadius = (
  size?: FlipCardSize
): FancyBorderRadius => (size ? SIZE_RADIUS[size] : SIZE_RADIUS.full);

const pickSide = <T>(side: 'front' | 'back', front: T, back: T): T =>
  side === 'front' ? front : back;

const resolveSideFinish = (p: FlipCardProps, side: 'front' | 'back') =>
  resolveFlipCardFinish(
    side === 'back' ? (p.backFinish ?? p.finish) : p.finish
  );

const resolveCardTestId = (p: FlipCardProps): string =>
  p.dataTestId ?? 'flip-card';

export function buildFlipCardFaceSpec(
  p: FlipCardProps,
  side: 'front' | 'back',
  flipped: boolean
) {
  const effects = resolveSideFinish(p, side);
  const explicitHolo = pickSide(side, p.showHolo, p.showHoloBack);
  return {
    p,
    side,
    content: pickSide(side, p.frontContent, p.backContent),
    facingAway: pickSide(side, flipped, !flipped),
    showHolo: explicitHolo ?? effects.holo,
    showFiligree: effects.filigree,
    hasMask: Boolean(pickSide(side, p.holoMaskImage, p.holoMaskImageBack)),
    testId: resolveCardTestId(p),
  };
}
