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

function partitionBySection<T extends { readonly section?: string }>(
  items: readonly T[]
) {
  const indexed = items.map((item, idx) => ({ item, idx }));
  return {
    top: indexed.filter((e) => e.item.section !== 'bottom'),
    bottom: indexed.filter((e) => e.item.section === 'bottom'),
  };
}

const resolveRailSide = (side?: string): 'left' | 'right' =>
  side === 'right' ? 'right' : 'left';

const resolveRailMode = (mode?: string): 'compact' | 'expanded' =>
  mode === 'compact' ? 'compact' : 'expanded';

const resolveItemAria = (
  ariaLabel: string | undefined,
  label: unknown
): string | undefined =>
  ariaLabel ?? (typeof label === 'string' ? label : undefined);

interface RailConfigInput extends ActiveIndexOptions {
  readonly items: readonly IdentifiableItem[];
  readonly side?: string;
  readonly mode?: string;
  readonly dataTestId?: string;
}

const resolveRailConfig = (input: RailConfigInput) => {
  const mode = resolveRailMode(input.mode);
  return {
    side: resolveRailSide(input.side),
    mode,
    testId: input.dataTestId ?? 'pill-nav-rail',
    active: resolveActiveIndex(input.items, input),
    isCompact: mode === 'compact',
  };
};

export const selectionState = {
  findIndexById,
  resolveActiveIndex,
  pickActiveOption,
  partitionBySection,
  resolveRailSide,
  resolveRailMode,
  resolveRailConfig,
  resolveItemAria,
} as const;
