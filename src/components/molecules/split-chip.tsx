import { Fragment, type ReactElement } from 'react';
import { Box } from 'styled-system/jsx';
import { resolveA11yString } from '../../i18n/strings';
import {
  type SplitChipProps,
  type SplitChipSegment,
  type SplitChipSeparator,
  splitChipState,
  type SplitChipTone,
} from '../../theme/split-chip-state';
import { SplitChipSegmentItem } from '../atoms/split-chip-segment';

interface SegmentEntryCtx {
  readonly total: number;
  readonly separator: SplitChipSeparator;
  readonly tone?: SplitChipTone;
  readonly testId: string;
}

const DEFAULT_CFG = {
  shape: 'chip',
  variant: 'tonal',
  size: 'md',
  separator: 'gap',
  testId: 'split-chip',
} as const;

function renderDivider(
  separator: SplitChipSeparator,
  index: number,
  testId: string
): ReactElement | null {
  if (separator !== 'divider' || index === 0) return null;
  return (
    <Box
      className="split_chip_divider"
      aria-hidden="true"
      data-testid={`${testId}-divider-${index}`}
    />
  );
}

function renderSegmentEntry(
  segment: SplitChipSegment,
  index: number,
  ctx: SegmentEntryCtx
): ReactElement {
  const position = splitChipState.resolveSegmentPosition(index, ctx.total);
  const resolvedTone = splitChipState.resolveSegmentTone(
    segment.tone,
    ctx.tone
  );
  return (
    <Fragment key={segment.id}>
      {renderDivider(ctx.separator, index, ctx.testId)}
      <SplitChipSegmentItem
        segment={segment}
        position={position}
        tone={resolvedTone}
        testId={`${ctx.testId}-segment-${segment.id}`}
      />
    </Fragment>
  );
}

function resolveAriaLabel(props: SplitChipProps): string {
  return props.ariaLabel ?? resolveA11yString(props.locale, 'splitChipLabel');
}

export function SplitChip(props: SplitChipProps): ReactElement {
  const cfg = { ...DEFAULT_CFG, ...props };
  const ctx: SegmentEntryCtx = {
    total: props.segments.length,
    separator: cfg.separator,
    tone: props.tone,
    testId: cfg.testId,
  };

  return (
    <Box
      className="split_chip"
      role="group"
      aria-label={resolveAriaLabel(props)}
      data-shape={cfg.shape}
      data-variant={cfg.variant}
      data-size={cfg.size}
      data-separator={cfg.separator}
      data-count={String(props.segments.length)}
      data-testid={cfg.testId}
    >
      {props.segments.map((segment, index) =>
        renderSegmentEntry(segment, index, ctx)
      )}
    </Box>
  );
}

export { SplitChipSegmentItem };
export type { SplitChipSegmentItemProps } from '../atoms/split-chip-segment';
