import { M3eIcon } from '@m3e/react/icon';
import { M3eIconButton } from '@m3e/react/icon-button';
import { createElement, type ReactElement } from 'react';
import { Box, LinkOverlay } from 'styled-system/jsx';
import { resolveAvatarString } from '../../i18n/avatar-strings';
import {
  AVATAR_CARD_DEFAULTS,
  type AvatarItem,
  type AvatarOverflowCardProps,
  avatarState,
} from '../../theme/avatar-state';
import { Avatar } from '../atoms/avatar';

type CardCfg = AvatarOverflowCardProps & typeof AVATAR_CARD_DEFAULTS;
const pick = <T,>(a: T | undefined, b: T): T => a ?? b;
const canClick = (item: AvatarItem, fn?: (i: AvatarItem) => void): boolean =>
  Boolean(item.onSelect || fn);

const runSelect = (item: AvatarItem, fn?: (i: AvatarItem) => void): void => {
  item.onSelect?.();
  fn?.(item);
};

const renderRowInner = (item: AvatarItem, cfg: CardCfg): ReactElement => (
  <>
    <Avatar
      src={item.src}
      alt={item.alt}
      name={item.name}
      initials={item.initials}
      icon={item.icon}
      shape={pick(item.shape, cfg.shape)}
      tone={pick(item.tone, cfg.tone)}
      size="sm"
      locale={cfg.locale}
      testId={`${cfg.testId}-avatar-${item.id}`}
    />
    <Box className="avatar_overflow_meta">
      <Box className="avatar_overflow_name">{item.name}</Box>
      {item.subtitle ? (
        <Box className="avatar_overflow_subtitle">{item.subtitle}</Box>
      ) : null}
    </Box>
  </>
);

const renderRowLink = (
  item: AvatarItem,
  cfg: CardCfg,
  inner: ReactElement
): ReactElement => (
  <LinkOverlay
    href={item.href}
    target={item.target}
    rel={avatarState.resolveLinkRel(item.target, item.rel)}
    className="avatar_overflow_link"
    onClick={() => runSelect(item, cfg.onItemSelect)}
    onKeyDown={cfg.onKeyDown}
  >
    {inner}
  </LinkOverlay>
);

function renderRowBody(item: AvatarItem, cfg: CardCfg): ReactElement {
  const inner = renderRowInner(item, cfg);
  if (item.href) return renderRowLink(item, cfg, inner);
  if (canClick(item, cfg.onItemSelect)) {
    return createElement(
      'button',
      {
        type: 'button',
        className: 'avatar_overflow_action',
        onClick: () => runSelect(item, cfg.onItemSelect),
        onKeyDown: cfg.onKeyDown,
      },
      inner
    );
  }
  return <Box className="avatar_overflow_static">{inner}</Box>;
}

const renderHeader = (heading: string, cfg: CardCfg): ReactElement => (
  <Box className="avatar_overflow_card_header">
    <Box className="avatar_overflow_card_title">{heading}</Box>
    <M3eIconButton
      className="avatar_overflow_close"
      aria-label={resolveAvatarString(cfg.locale, 'avatarOverflowClose')}
      data-testid={`${cfg.testId}-close`}
      onClick={cfg.onClose}
      onKeyDown={cfg.onKeyDown}
    >
      <M3eIcon name="close" aria-hidden="true" />
    </M3eIconButton>
  </Box>
);

const renderList = (cfg: CardCfg): ReactElement => (
  <Box className="avatar_overflow_list" role="list">
    {cfg.items.map((item) => (
      <Box
        key={item.id}
        className="avatar_overflow_row"
        role="listitem"
        data-testid={`${cfg.testId}-item-${item.id}`}
      >
        {renderRowBody(item, cfg)}
      </Box>
    ))}
  </Box>
);

const renderExtra = (cfg: CardCfg): ReactElement | null =>
  cfg.extraCount > 0 ? (
    <Box className="avatar_overflow_footer" data-testid={`${cfg.testId}-extra`}>
      {avatarState.formatExtraLabel(
        cfg.extraCount,
        resolveAvatarString(cfg.locale, 'avatarOverflowMoreSuffix')
      )}
    </Box>
  ) : null;

export function AvatarOverflowCard(
  props: AvatarOverflowCardProps
): ReactElement | null {
  if (!props.open) return null;
  const cfg: CardCfg = { ...AVATAR_CARD_DEFAULTS, ...props };
  const heading =
    props.title ?? resolveAvatarString(props.locale, 'avatarOverflowCardTitle');
  return (
    <Box
      id={props.cardId}
      className="avatar_overflow_card"
      role="dialog"
      aria-label={heading}
      data-align={cfg.align}
      data-layout={cfg.layout}
      data-testid={cfg.testId}
    >
      {renderHeader(heading, cfg)}
      {renderList(cfg)}
      {renderExtra(cfg)}
    </Box>
  );
}
