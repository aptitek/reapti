import type { ShapeName } from '@m3e/react/shape';
import type { KeyboardEvent } from 'react';

export type AvatarShape = ShapeName;
export type AvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';
export type AvatarTone =
  | 'surface'
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'error'
  | 'warning'
  | 'info';
export type AvatarDisplayMode = 'image' | 'initials' | 'icon';
export type AvatarOverlap = 'tight' | 'normal' | 'loose';
export type AvatarCardAlign = 'start' | 'center' | 'end';
export type AvatarCardLayout = 'list' | 'grid';

export const AVATAR_SHAPES: readonly AvatarShape[] = [
  'circle',
  'square',
  'oval',
  'pill',
  'arch',
  'fan',
  'arrow',
  'slanted',
  'semicircle',
  'triangle',
  'diamond',
  'pentagon',
  'hexagon',
  'gem',
  'heart',
  'bun',
  'puffy',
  'puffy-diamond',
  'ghost-ish',
  'flower',
  'sunny',
  'very-sunny',
  'burst',
  'soft-burst',
  'boom',
  'soft-boom',
  '4-leaf-clover',
  '8-leaf-clover',
  '4-sided-cookie',
  '6-sided-cookie',
  '7-sided-cookie',
  '9-sided-cookie',
  '12-sided-cookie',
  'pixel-circle',
  'pixel-triangle',
] as const;

export interface AvatarItem {
  readonly id: string;
  readonly name: string;
  readonly src?: string;
  readonly alt?: string;
  readonly initials?: string;
  readonly icon?: string;
  readonly subtitle?: string;
  readonly shape?: AvatarShape;
  readonly tone?: AvatarTone;
  readonly href?: string;
  readonly target?: '_self' | '_blank' | '_parent' | '_top';
  readonly rel?: string;
  readonly onSelect?: () => void;
}

export interface AvatarProps {
  readonly src?: string;
  readonly alt?: string;
  readonly name?: string;
  readonly initials?: string;
  readonly icon?: string;
  readonly shape?: AvatarShape;
  readonly size?: AvatarSize;
  readonly tone?: AvatarTone;
  readonly ring?: boolean;
  readonly href?: string;
  readonly target?: '_self' | '_blank' | '_parent' | '_top';
  readonly rel?: string;
  readonly ariaLabel?: string;
  readonly locale?: string;
  readonly className?: string;
  readonly testId?: string;
  readonly onSelect?: () => void;
}

export interface AvatarStackProps {
  readonly items: readonly AvatarItem[];
  readonly maxVisible?: number;
  readonly totalCount?: number;
  readonly shape?: AvatarShape;
  readonly size?: AvatarSize;
  readonly tone?: AvatarTone;
  readonly overlap?: AvatarOverlap;
  readonly cardAlign?: AvatarCardAlign;
  readonly cardLayout?: AvatarCardLayout;
  readonly defaultOverflowOpen?: boolean;
  readonly overflowTitle?: string;
  readonly ariaLabel?: string;
  readonly locale?: string;
  readonly className?: string;
  readonly testId?: string;
  readonly onOverflowToggle?: (open: boolean) => void;
  readonly onItemSelect?: (item: AvatarItem) => void;
}

export interface AvatarOverflowCardProps {
  readonly items: readonly AvatarItem[];
  readonly open: boolean;
  readonly cardId: string;
  readonly title?: string;
  readonly extraCount?: number;
  readonly shape?: AvatarShape;
  readonly tone?: AvatarTone;
  readonly align?: AvatarCardAlign;
  readonly layout?: AvatarCardLayout;
  readonly locale?: string;
  readonly testId?: string;
  readonly onClose: () => void;
  readonly onItemSelect?: (item: AvatarItem) => void;
  readonly onKeyDown?: (event: KeyboardEvent) => void;
}

export interface AvatarStackPartition {
  readonly visible: readonly AvatarItem[];
  readonly hidden: readonly AvatarItem[];
  readonly overflowCount: number;
  readonly extraCount: number;
}

function extractNameInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  const first = parts[0].charAt(0);
  const last = parts[parts.length - 1].charAt(0);
  return `${first}${last}`.toUpperCase();
}

const trimStr = (value?: string): string => (value ?? '').trim();

function resolveInitials(name?: string, initials?: string): string {
  const custom = trimStr(initials);
  if (custom.length > 0) return custom.slice(0, 2).toUpperCase();
  return extractNameInitials(trimStr(name));
}

function resolveDisplayMode(
  src?: string,
  initials?: string
): AvatarDisplayMode {
  if (trimStr(src).length > 0) return 'image';
  return initials ? 'initials' : 'icon';
}

function resolveBlankTargetRel(target?: string): string | undefined {
  return target === '_blank' ? 'noopener noreferrer' : undefined;
}

function resolveLinkRel(target?: string, rel?: string): string | undefined {
  const clean = (rel ?? '').trim();
  return clean ? clean : resolveBlankTargetRel(target);
}

function formatOverflowCount(count: number): string {
  return count > 99 ? '+99' : `+${String(count)}`;
}

function formatExtraLabel(count: number, suffix: string): string {
  return `+${String(count)} ${suffix}`;
}

function partitionStack(
  items: readonly AvatarItem[],
  maxVisible: number,
  totalCount?: number
): AvatarStackPartition {
  const limit = Math.max(0, Math.floor(maxVisible));
  const visible = items.slice(0, limit);
  const hidden = items.slice(limit);
  const expectedTotal = Math.max(items.length, totalCount ?? items.length);
  const overflowCount = Math.max(0, expectedTotal - visible.length);
  const extraCount = Math.max(0, expectedTotal - items.length);
  return { visible, hidden, overflowCount, extraCount };
}

function resolveOverflowCardItems(
  partition: AvatarStackPartition
): readonly AvatarItem[] {
  return partition.hidden.length > 0 ? partition.hidden : partition.visible;
}

function isEscapeKey(key: string): boolean {
  return key === 'Escape';
}

export const AVATAR_CARD_DEFAULTS: {
  readonly shape: AvatarShape;
  readonly tone: AvatarTone;
  readonly align: AvatarCardAlign;
  readonly layout: AvatarCardLayout;
  readonly extraCount: number;
  readonly testId: string;
} = {
  shape: 'circle',
  tone: 'primary',
  align: 'end',
  layout: 'list',
  extraCount: 0,
  testId: 'avatar-overflow-card',
};

export const AVATAR_STACK_DEFAULTS: {
  readonly maxVisible: number;
  readonly shape: AvatarShape;
  readonly size: AvatarSize;
  readonly tone: AvatarTone;
  readonly overlap: AvatarOverlap;
  readonly cardAlign: AvatarCardAlign;
  readonly cardLayout: AvatarCardLayout;
  readonly testId: string;
} = {
  maxVisible: 4,
  shape: 'circle',
  size: 'md',
  tone: 'primary',
  overlap: 'normal',
  cardAlign: 'end',
  cardLayout: 'list',
  testId: 'avatar-stack',
};

function formatAvatarLabel(
  base: string,
  initials: string,
  useInitialsPrefix: boolean
): string {
  return useInitialsPrefix ? `${initials} - ${base}` : base;
}

function resolveAccessibleLabel(opts: {
  readonly base: string;
  readonly initials: string;
  readonly mode: AvatarDisplayMode;
  readonly isInteractive: boolean;
}): string {
  return formatAvatarLabel(
    opts.base,
    opts.initials,
    opts.isInteractive && opts.mode === 'initials'
  );
}

export const avatarState = {
  resolveInitials,
  resolveDisplayMode,
  resolveLinkRel,
  formatOverflowCount,
  formatExtraLabel,
  formatAvatarLabel,
  resolveAccessibleLabel,
  partitionStack,
  resolveOverflowCardItems,
  isEscapeKey,
} as const;
