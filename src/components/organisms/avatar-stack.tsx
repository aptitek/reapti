import React, { type KeyboardEvent, type ReactElement } from 'react';
import { Box } from 'styled-system/jsx';
import { resolveAvatarString } from '../../i18n/avatar-strings';
import {
  AVATAR_STACK_DEFAULTS,
  type AvatarItem,
  type AvatarStackPartition,
  type AvatarStackProps,
  avatarState,
} from '../../theme/avatar-state';
import { Avatar } from '../atoms/avatar';
import { Badge } from '../atoms/badge';
import { AvatarOverflowCard } from '../molecules/avatar-overflow-card';

const joinStackClass = (extra?: string): string =>
  extra ? `avatar_stack ${extra}` : 'avatar_stack';

const resolveItemSelect = (
  item: AvatarItem,
  fn?: (i: AvatarItem) => void
): (() => void) | undefined =>
  !item.onSelect && !fn
    ? undefined
    : () => {
        item.onSelect?.();
        fn?.(item);
      };

function useStackCtx(props: AvatarStackProps) {
  const cfg = { ...AVATAR_STACK_DEFAULTS, ...props };
  const [open, setOpen] = React.useState(Boolean(props.defaultOverflowOpen));
  const cardId = React.useId();
  const onSetOpen = (next: boolean): void => {
    setOpen(next);
    props.onOverflowToggle?.(next);
  };
  const onKeyDown = (e: KeyboardEvent): void => {
    if (open && avatarState.isEscapeKey(e.key)) onSetOpen(false);
  };
  return { ...cfg, cardId, open, onSetOpen, onKeyDown };
}

type StackCtx = ReturnType<typeof useStackCtx>;

const renderSlot = (item: AvatarItem, ctx: StackCtx): ReactElement => (
  <Box
    key={item.id}
    className="avatar_stack_slot"
    data-testid={`${ctx.testId}-slot-${item.id}`}
  >
    <Avatar
      src={item.src}
      alt={item.alt}
      name={item.name}
      initials={item.initials}
      icon={item.icon}
      shape={item.shape ?? ctx.shape}
      size={ctx.size}
      tone={item.tone ?? ctx.tone}
      ring
      href={item.href}
      target={item.target}
      rel={item.rel}
      locale={ctx.locale}
      testId={`${ctx.testId}-avatar-${item.id}`}
      onSelect={resolveItemSelect(item, ctx.onItemSelect)}
    />
    <Box className="avatar_stack_tooltip" aria-hidden="true">
      {item.name}
    </Box>
  </Box>
);

function renderOverflowBadge(
  partition: AvatarStackPartition,
  ctx: StackCtx
): ReactElement | null {
  if (partition.overflowCount <= 0) return null;
  const text = avatarState.formatOverflowCount(partition.overflowCount);
  const toggleLabel = `${resolveAvatarString(ctx.locale, 'avatarOverflowToggle')} (${text})`;
  return (
    <Box className="avatar_stack_slot avatar_stack_overflow_slot">
      <Badge
        shape={ctx.shape}
        size={ctx.size}
        tone={ctx.open ? 'primary' : 'inverse'}
        ring
        active={ctx.open}
        expanded={ctx.open}
        controlsId={ctx.cardId}
        ariaLabel={toggleLabel}
        testId={`${ctx.testId}-overflow`}
        onSelect={() => ctx.onSetOpen(!ctx.open)}
        onKeyDown={ctx.onKeyDown}
      >
        {text}
      </Badge>
    </Box>
  );
}

const renderOverflowCard = (
  partition: AvatarStackPartition,
  ctx: StackCtx
): ReactElement | null => {
  if (partition.overflowCount <= 0) return null;
  const cardItems = avatarState.resolveOverflowCardItems(partition);
  return (
    <AvatarOverflowCard
      items={cardItems}
      open={ctx.open}
      cardId={ctx.cardId}
      title={ctx.overflowTitle}
      extraCount={partition.extraCount}
      shape={ctx.shape}
      tone={ctx.tone}
      align={ctx.cardAlign}
      layout={ctx.cardLayout}
      locale={ctx.locale}
      testId={`${ctx.testId}-card`}
      onClose={() => ctx.onSetOpen(false)}
      onItemSelect={ctx.onItemSelect}
      onKeyDown={ctx.onKeyDown}
    />
  );
};

export function AvatarStack(props: AvatarStackProps): ReactElement {
  const ctx = useStackCtx(props);
  const partition = avatarState.partitionStack(
    props.items,
    ctx.maxVisible,
    props.totalCount
  );
  return (
    <Box
      className={joinStackClass(props.className)}
      role="group"
      aria-label={
        props.ariaLabel ?? resolveAvatarString(props.locale, 'avatarStackLabel')
      }
      data-size={ctx.size}
      data-overlap={ctx.overlap}
      data-count={String(props.items.length)}
      data-open={String(ctx.open)}
      data-testid={ctx.testId}
    >
      <Box className="avatar_stack_rail">
        {partition.visible.map((item) => renderSlot(item, ctx))}
        {renderOverflowBadge(partition, ctx)}
      </Box>
      {renderOverflowCard(partition, ctx)}
    </Box>
  );
}
