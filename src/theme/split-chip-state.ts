import type { ReactNode } from 'react';
import { runtimeDom, type ItemPosition } from '../lib/dom/runtime';

export type SplitChipShape = 'chip' | 'pill' | 'chevron';
export type SplitChipVariant = 'tonal' | 'filled' | 'outlined' | 'elevated';
export type SplitChipSize = 'sm' | 'md' | 'lg';
export type SplitChipSeparator = 'gap' | 'divider';
export type SplitChipTone =
  | 'surface'
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'error'
  | 'warning'
  | 'info';
export type SplitChipSegmentPosition = 'only' | 'start' | 'middle' | 'end';

export interface SplitChipLinkEvent {
  preventDefault?: () => void;
}

export interface SplitChipSegment {
  readonly id: string;
  readonly label?: string;
  readonly icon?: string | ReactNode;
  readonly tone?: SplitChipTone;
  readonly href?: string;
  readonly target?: '_self' | '_blank' | '_parent' | '_top';
  readonly rel?: string;
  readonly ariaLabel?: string;
  readonly onClick?: (event: SplitChipLinkEvent) => void;
}

export interface SplitChipProps {
  readonly segments: readonly SplitChipSegment[];
  readonly shape?: SplitChipShape;
  readonly variant?: SplitChipVariant;
  readonly size?: SplitChipSize;
  readonly separator?: SplitChipSeparator;
  readonly tone?: SplitChipTone;
  readonly ariaLabel?: string;
  readonly locale?: string;
  readonly testId?: string;
}

const POSITION_MAP: Readonly<Record<ItemPosition, SplitChipSegmentPosition>> = {
  only: 'only',
  first: 'start',
  middle: 'middle',
  last: 'end',
};

function resolveSegmentPosition(
  index: number,
  total: number
): SplitChipSegmentPosition {
  return POSITION_MAP[runtimeDom.resolveItemPosition(index, total)];
}

const resolveBlankRel = (target?: string): string | undefined =>
  target === '_blank' ? 'noopener noreferrer' : undefined;

function resolveSegmentRel(target?: string, rel?: string): string | undefined {
  const trimmed = rel ? rel.trim() : '';
  return trimmed ? trimmed : resolveBlankRel(target);
}

function resolveSegmentTone(
  segmentTone?: SplitChipTone,
  defaultTone?: SplitChipTone
): SplitChipTone {
  return segmentTone ?? defaultTone ?? 'surface';
}

function isSegmentLink(segment: SplitChipSegment): boolean {
  return Boolean(segment.href && segment.href.trim().length > 0);
}

function resolveSegmentAriaLabel(
  segment: SplitChipSegment
): string | undefined {
  if (segment.ariaLabel && segment.ariaLabel.trim().length > 0) {
    return segment.ariaLabel.trim();
  }
  return undefined;
}

export const splitChipState = {
  resolveSegmentPosition,
  resolveSegmentRel,
  resolveSegmentTone,
  isSegmentLink,
  resolveSegmentAriaLabel,
} as const;
