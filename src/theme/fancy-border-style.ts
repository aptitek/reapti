import type { ReactNode } from 'react';
import type { SemanticColorToken } from '../tokens/md3';

export type FancyBorderRadius =
  'none' | 'extraSmall' | 'small' | 'medium' | 'large' | 'extraLarge' | 'full';

export type FancyBorderDisplay = 'inline' | 'block';

export type FancyBorderHost = Readonly<{
  style?: Readonly<{
    setProperty: (name: string, value: string) => void;
    removeProperty?: (name: string) => string;
  }>;
}>;

export interface FancyBorderProps {
  readonly id?: string;
  readonly children?: ReactNode;
  readonly active?: boolean;
  readonly paused?: boolean;
  readonly borderWidth?: number;
  readonly shineDuration?: number;
  readonly colors?: readonly SemanticColorToken[];
  readonly radius?: FancyBorderRadius;
  readonly display?: FancyBorderDisplay;
  readonly className?: string;
  readonly dataTestId?: string;
}

type FancyBorderStyle = NonNullable<FancyBorderHost['style']>;

const COLOR_VARS = [
  '--fancy-border-color-1',
  '--fancy-border-color-2',
  '--fancy-border-color-3',
] as const;

const toColorVar = (token: SemanticColorToken): string =>
  `var(--colors-${token.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`)})`;

const pickColor = (
  colors: readonly SemanticColorToken[],
  index: number,
  fallback: SemanticColorToken
): string => toColorVar(colors[index] ?? fallback);

const resolveBorderColors = (
  colors?: readonly SemanticColorToken[]
): readonly string[] | null => {
  const first = colors?.[0];
  if (!first) return null;
  return [
    toColorVar(first),
    pickColor(colors, 1, first),
    pickColor(colors, 2, first),
  ];
};

const syncProp = (
  style: FancyBorderStyle,
  name: string,
  value: string | null
): void => {
  if (value === null) {
    style.removeProperty?.(name);
    return;
  }
  style.setProperty(name, value);
};

const formatPositive = (
  value: number | undefined,
  unit: string
): string | null =>
  value !== undefined && value > 0 ? `${value}${unit}` : null;

const syncColors = (
  style: FancyBorderStyle,
  colors?: readonly SemanticColorToken[]
): void => {
  const resolved = resolveBorderColors(colors);
  COLOR_VARS.forEach((prop, index) => {
    syncProp(style, prop, resolved?.[index] ?? null);
  });
};

export function syncFancyBorderHost(
  host: FancyBorderHost | null,
  props: FancyBorderProps
): void {
  const style = host?.style;
  if (!style) return;
  syncProp(
    style,
    '--fancy-border-width',
    formatPositive(props.borderWidth, 'px')
  );
  syncProp(
    style,
    '--fancy-border-duration',
    formatPositive(props.shineDuration, 's')
  );
  syncColors(style, props.colors);
}
