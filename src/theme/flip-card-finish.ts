import type { ReactNode } from 'react';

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
    readonly elevation?: FlipCardElevation;
  };

const FINISH_FLAGS = {
  cosmic: { filigree: true, holo: true },
  filigree: { filigree: true, holo: false },
  holo: { filigree: false, holo: true },
  clean: { filigree: false, holo: false },
} as const;

export const resolveFlipCardFinish = (finish?: FlipCardFinish) =>
  finish ? FINISH_FLAGS[finish] : FINISH_FLAGS.clean;
