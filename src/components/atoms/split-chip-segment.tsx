import { M3eIcon } from '@m3e/react/icon';
import type { ReactElement, ReactNode } from 'react';
import { Box, LinkOverlay } from 'styled-system/jsx';
import {
  type SplitChipSegment,
  type SplitChipSegmentPosition,
  splitChipState,
  type SplitChipTone,
} from '../../theme/split-chip-state';

export type SplitChipSegmentItemProps = {
  readonly segment: SplitChipSegment;
  readonly position: SplitChipSegmentPosition;
  readonly tone: SplitChipTone;
  readonly testId: string;
};

function renderSegmentIcon(icon?: string | ReactNode): ReactElement | null {
  if (!icon) return null;
  if (typeof icon === 'string') {
    return (
      <M3eIcon
        name={icon}
        className="split_chip_icon"
        aria-hidden="true"
        data-icon={icon}
      />
    );
  }
  return (
    <Box className="split_chip_icon" aria-hidden="true">
      {icon}
    </Box>
  );
}

function renderSegmentLabel(label?: string): ReactElement | null {
  if (!label) return null;
  return <Box className="split_chip_label">{label}</Box>;
}

function renderSegmentBody(
  segment: SplitChipSegment,
  isLink: boolean
): ReactElement {
  const iconNode = renderSegmentIcon(segment.icon);
  const labelNode = renderSegmentLabel(segment.label);
  if (!isLink) {
    return (
      <>
        {iconNode}
        {labelNode}
      </>
    );
  }
  return (
    <LinkOverlay
      href={segment.href}
      target={segment.target}
      rel={splitChipState.resolveSegmentRel(segment.target, segment.rel)}
      aria-label={splitChipState.resolveSegmentAriaLabel(segment)}
      className="split_chip_link"
      onClick={segment.onClick}
    >
      {iconNode}
      {labelNode}
    </LinkOverlay>
  );
}

export function SplitChipSegmentItem(
  props: SplitChipSegmentItemProps
): ReactElement {
  const isLink = splitChipState.isSegmentLink(props.segment);
  return (
    <Box
      className="split_chip_segment"
      data-position={props.position}
      data-tone={props.tone}
      data-interactive={String(isLink)}
      data-segment-id={props.segment.id}
      data-testid={props.testId}
    >
      {renderSegmentBody(props.segment, isLink)}
    </Box>
  );
}
