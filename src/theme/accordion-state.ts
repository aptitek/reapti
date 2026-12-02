import type { ReactNode } from 'react';

export type AccordionVariant = 'elevated' | 'flush' | 'outlined';
export type AccordionItemPosition = 'only' | 'first' | 'middle' | 'last';

export interface AccordionItemData {
  readonly id: string;
  readonly title: string;
  readonly subtitle?: string;
  readonly icon?: string | ReactNode;
  readonly content: ReactNode;
  readonly disabled?: boolean;
}

export interface AccordionKeyEvent {
  readonly key: string;
  readonly preventDefault?: () => void;
}

export interface AccordionProps {
  readonly id?: string;
  readonly items: readonly AccordionItemData[];
  readonly variant?: AccordionVariant;
  readonly alwaysOpen?: boolean;
  readonly expandedIds?: readonly string[];
  readonly defaultExpandedIds?: readonly string[];
  readonly onExpandedChange?: (expandedIds: readonly string[]) => void;
  readonly ariaLabel?: string;
  readonly locale?: string;
  readonly testId?: string;
}

function resolveMultiPosition(
  index: number,
  total: number
): AccordionItemPosition {
  if (index <= 0) return 'first';
  if (index >= total - 1) return 'last';
  return 'middle';
}

function resolveItemPosition(
  index: number,
  total: number
): AccordionItemPosition {
  if (total <= 1) return 'only';
  return resolveMultiPosition(index, total);
}

function normalizeExpandedIds(
  ids: readonly string[] | undefined,
  items: readonly AccordionItemData[],
  alwaysOpen: boolean
): readonly string[] {
  const valid = new Set(
    items.filter((item) => !item.disabled).map((item) => item.id)
  );
  const unique = Array.from(new Set((ids ?? []).filter((id) => valid.has(id))));
  return alwaysOpen ? unique : unique.slice(0, 1);
}

function toggleExpandedIds(
  current: readonly string[],
  itemId: string,
  alwaysOpen: boolean
): readonly string[] {
  if (current.includes(itemId)) return current.filter((id) => id !== itemId);
  return alwaysOpen ? current.concat(itemId) : [itemId];
}

function resolveEnabledIndices(
  items: readonly AccordionItemData[]
): readonly number[] {
  return items.reduce<readonly number[]>(
    (acc, item, idx) => (item.disabled ? acc : acc.concat(idx)),
    []
  );
}

function resolveStepIndex(
  enabled: readonly number[],
  currentIndex: number,
  step: 1 | -1
): number {
  const pos = enabled.indexOf(currentIndex);
  if (pos < 0) return enabled[0];
  return enabled[(pos + step + enabled.length) % enabled.length];
}

function resolveArrowIndex(
  enabled: readonly number[],
  currentIndex: number,
  key: string
): number | null {
  if (key === 'ArrowDown') return resolveStepIndex(enabled, currentIndex, 1);
  if (key === 'ArrowUp') return resolveStepIndex(enabled, currentIndex, -1);
  return null;
}

function resolveEdgeIndex(
  enabled: readonly number[],
  key: string
): number | null {
  if (key === 'Home') return enabled[0];
  if (key === 'End') return enabled[enabled.length - 1];
  return null;
}

function resolveAdjacentIndex(
  items: readonly AccordionItemData[],
  currentIndex: number,
  key: string
): number | null {
  const enabled = resolveEnabledIndices(items);
  if (enabled.length === 0) return null;
  return (
    resolveArrowIndex(enabled, currentIndex, key) ??
    resolveEdgeIndex(enabled, key)
  );
}

const resolveTriggerId = (baseId: string, itemId: string): string =>
  `${baseId}-header-${itemId}`;

const resolvePanelId = (baseId: string, itemId: string): string =>
  `${baseId}-panel-${itemId}`;

function focusTriggerById(triggerId: string): void {
  if (typeof document === 'undefined') return;
  const el = document.getElementById(triggerId);
  if (el) el.focus();
}

export const accordionState = {
  resolveItemPosition,
  normalizeExpandedIds,
  toggleExpandedIds,
  resolveAdjacentIndex,
  resolveTriggerId,
  resolvePanelId,
  focusTriggerById,
} as const;
