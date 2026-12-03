export interface IdentifiableItem {
  readonly id: string;
}

export interface ActiveIndexOptions {
  readonly selectedIndex?: number;
  readonly selectedId?: string;
  readonly defaultIndex?: number;
}

function findIndexById(
  items: readonly IdentifiableItem[],
  selectedId?: string
): number {
  return selectedId ? items.findIndex((item) => item.id === selectedId) : -1;
}

function resolveFallbackIndex(
  items: readonly IdentifiableItem[],
  opts: ActiveIndexOptions
): number {
  const byId = findIndexById(items, opts.selectedId);
  return byId >= 0 ? byId : (opts.defaultIndex ?? 0);
}

function resolveActiveIndex(
  items: readonly IdentifiableItem[],
  opts: ActiveIndexOptions = {}
): number {
  if (opts.selectedIndex !== undefined) return opts.selectedIndex;
  return resolveFallbackIndex(items, opts);
}

function pickActiveOption<T>(
  isSelected: boolean,
  activeValue: T | undefined,
  defaultValue: T | undefined
): T | undefined {
  if (isSelected && activeValue !== undefined) return activeValue;
  return defaultValue;
}

export const selectionState = {
  findIndexById,
  resolveActiveIndex,
  pickActiveOption,
} as const;
