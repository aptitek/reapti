import React, { type ReactElement } from 'react';
import { Box } from 'styled-system/jsx';
import { resolveA11yString } from '../../i18n/strings';
import {
  type AccordionItemData,
  type AccordionKeyEvent,
  type AccordionProps,
  type AccordionVariant,
  accordionState,
} from '../../theme/accordion-state';
import { AccordionItem } from '../atoms/accordion-item';

interface AccordionEntryCtx {
  readonly baseId: string;
  readonly testId: string;
  readonly items: readonly AccordionItemData[];
  readonly expandedSet: ReadonlySet<string>;
  readonly onToggle: (item: AccordionItemData) => void;
  readonly onKeyNav: (index: number, event: AccordionKeyEvent) => void;
}

const DEFAULT_CFG = {
  variant: 'elevated',
  alwaysOpen: false,
  testId: 'accordion',
} as const;

const resolveAriaLabel = (props: AccordionProps): string =>
  props.ariaLabel ?? resolveA11yString(props.locale, 'accordionLabel');

function renderEntry(
  item: AccordionItemData,
  index: number,
  ctx: AccordionEntryCtx
): ReactElement {
  const position = accordionState.resolveItemPosition(index, ctx.items.length);
  return (
    <AccordionItem
      key={item.id}
      item={item}
      expanded={ctx.expandedSet.has(item.id)}
      position={position}
      triggerId={accordionState.resolveTriggerId(ctx.baseId, item.id)}
      panelId={accordionState.resolvePanelId(ctx.baseId, item.id)}
      testId={`${ctx.testId}-item-${item.id}`}
      onToggle={() => ctx.onToggle(item)}
      onKeyDown={(event) => ctx.onKeyNav(index, event)}
    />
  );
}

function handleKeyboardNav(
  ctx: {
    readonly baseId: string;
    readonly items: readonly AccordionItemData[];
  },
  index: number,
  event: AccordionKeyEvent
): void {
  const next = accordionState.resolveAdjacentIndex(ctx.items, index, event.key);
  if (next === null) return;
  event.preventDefault?.();
  const target = ctx.items[next];
  accordionState.focusTriggerById(
    accordionState.resolveTriggerId(ctx.baseId, target.id)
  );
}

function resolveActiveIds(
  props: AccordionProps,
  internalIds: readonly string[],
  alwaysOpen: boolean
): readonly string[] {
  if (props.expandedIds === undefined) return internalIds;
  return accordionState.normalizeExpandedIds(
    props.expandedIds,
    props.items,
    alwaysOpen
  );
}

interface ToggleSpec {
  readonly props: AccordionProps;
  readonly activeIds: readonly string[];
  readonly alwaysOpen: boolean;
  readonly setInternalIds: (next: readonly string[]) => void;
}

function commitToggle(spec: ToggleSpec, next: readonly string[]): void {
  if (spec.props.expandedIds === undefined) spec.setInternalIds(next);
  spec.props.onExpandedChange?.(next);
}

function toggleAccordionItem(spec: ToggleSpec, item: AccordionItemData): void {
  if (item.disabled) return;
  commitToggle(
    spec,
    accordionState.toggleExpandedIds(spec.activeIds, item.id, spec.alwaysOpen)
  );
}

interface ResolvedAccordionCfg {
  readonly variant: AccordionVariant;
  readonly alwaysOpen: boolean;
  readonly testId: string;
}

function renderAccordionList(
  props: AccordionProps,
  cfg: ResolvedAccordionCfg,
  ctx: AccordionEntryCtx
): ReactElement {
  return (
    <Box
      id={ctx.baseId}
      className="accordion"
      role="region"
      aria-label={resolveAriaLabel(props)}
      data-variant={cfg.variant}
      data-always-open={String(cfg.alwaysOpen)}
      data-count={String(props.items.length)}
      data-testid={cfg.testId}
    >
      {props.items.map((item, index) => renderEntry(item, index, ctx))}
    </Box>
  );
}

export function Accordion(props: AccordionProps): ReactElement {
  const autoId = React.useId();
  const cfg = { ...DEFAULT_CFG, ...props };
  const baseId = props.id ?? `accordion-${autoId}`;
  const [internalIds, setInternalIds] = React.useState<readonly string[]>(() =>
    accordionState.normalizeExpandedIds(
      props.defaultExpandedIds,
      props.items,
      cfg.alwaysOpen
    )
  );
  const activeIds = resolveActiveIds(props, internalIds, cfg.alwaysOpen);
  const spec = { props, activeIds, alwaysOpen: cfg.alwaysOpen, setInternalIds };
  const ctx: AccordionEntryCtx = {
    baseId,
    testId: cfg.testId,
    items: props.items,
    expandedSet: new Set(activeIds),
    onToggle: (item) => toggleAccordionItem(spec, item),
    onKeyNav: (idx, ev) =>
      handleKeyboardNav({ baseId, items: props.items }, idx, ev),
  };
  return renderAccordionList(props, cfg, ctx);
}

export { AccordionItem };
export type { AccordionItemProps } from '../atoms/accordion-item';
