import { M3eIcon } from '@m3e/react/icon';
import { M3eShape } from '@m3e/react/shape';
import { createElement, type ReactElement } from 'react';
import { Box, LinkOverlay } from 'styled-system/jsx';
import { resolveAvatarString } from '../../i18n/avatar-strings';
import {
  type AvatarProps,
  type AvatarShape,
  avatarState,
} from '../../theme/avatar-state';

const DEFAULT_AVATAR = {
  shape: 'circle',
  size: 'md',
  tone: 'primary',
  icon: 'person',
  testId: 'avatar',
} as const;

const firstStr = (a?: string, b?: string): string | undefined => a ?? b;
const joinClass = (extra?: string): string =>
  extra ? `avatar ${extra}` : 'avatar';

const resolveLabel = (props: AvatarProps): string =>
  firstStr(firstStr(props.ariaLabel, props.alt), props.name) ??
  resolveAvatarString(props.locale, 'avatarLabel');

function buildCtx(
  props: AvatarProps,
  cfg: {
    readonly shape: AvatarShape;
    readonly icon: string;
    readonly testId: string;
  }
) {
  const initials = avatarState.resolveInitials(props.name, props.initials);
  const mode = avatarState.resolveDisplayMode(props.src, initials);
  const isInteractive = Boolean(props.href || props.onSelect);
  return {
    mode,
    initials,
    label: avatarState.resolveAccessibleLabel({
      base: resolveLabel(props),
      initials,
      mode,
      isInteractive,
    }),
    shape: cfg.shape,
    icon: cfg.icon,
    testId: cfg.testId,
    isInteractive,
    rootClass: joinClass(props.className),
    a11yImg: !isInteractive && mode !== 'image',
  };
}

type AvatarCtx = ReturnType<typeof buildCtx>;

const renderImg = (props: AvatarProps, ctx: AvatarCtx): ReactElement =>
  createElement('img', {
    className: 'avatar_img',
    src: props.src,
    alt: ctx.isInteractive ? '' : ctx.label,
    'aria-hidden': ctx.isInteractive ? true : undefined,
    draggable: false,
    'data-testid': `${ctx.testId}-img`,
  });

function renderContent(props: AvatarProps, ctx: AvatarCtx): ReactElement {
  if (ctx.mode === 'image') return renderImg(props, ctx);
  if (ctx.mode === 'initials') {
    return (
      <Box
        className="avatar_initials"
        aria-hidden="true"
        data-testid={`${ctx.testId}-initials`}
      >
        {ctx.initials}
      </Box>
    );
  }
  return (
    <M3eIcon
      name={ctx.icon}
      className="avatar_icon"
      aria-hidden="true"
      data-testid={`${ctx.testId}-icon`}
    />
  );
}

const renderShape = (props: AvatarProps, ctx: AvatarCtx): ReactElement => (
  <M3eShape
    name={ctx.shape}
    className="avatar_shape"
    data-shape={ctx.shape}
    data-testid={`${ctx.testId}-shape`}
  >
    {renderContent(props, ctx)}
  </M3eShape>
);

const renderBtn = (
  props: AvatarProps,
  ctx: AvatarCtx,
  node: ReactElement
): ReactElement =>
  createElement(
    'button',
    {
      type: 'button',
      className: 'avatar_btn',
      'aria-label': ctx.label,
      'data-testid': `${ctx.testId}-btn`,
      onClick: props.onSelect,
    },
    node
  );

function renderBody(props: AvatarProps, ctx: AvatarCtx): ReactElement {
  const shapeNode = renderShape(props, ctx);
  if (props.href) {
    return (
      <LinkOverlay
        href={props.href}
        target={props.target}
        rel={avatarState.resolveLinkRel(props.target, props.rel)}
        aria-label={ctx.label}
        className="avatar_link"
        data-testid={`${ctx.testId}-link`}
        onClick={props.onSelect}
      >
        {shapeNode}
      </LinkOverlay>
    );
  }
  return props.onSelect ? renderBtn(props, ctx, shapeNode) : shapeNode;
}

export function Avatar(props: AvatarProps): ReactElement {
  const cfg = { ...DEFAULT_AVATAR, ...props };
  const ctx = buildCtx(props, cfg);
  return (
    <Box
      className={ctx.rootClass}
      role={ctx.a11yImg ? 'img' : undefined}
      aria-label={ctx.a11yImg ? ctx.label : undefined}
      data-shape={cfg.shape}
      data-size={cfg.size}
      data-tone={cfg.tone}
      data-mode={ctx.mode}
      data-ring={String(Boolean(props.ring))}
      data-interactive={String(ctx.isInteractive)}
      data-testid={cfg.testId}
    >
      {renderBody(props, ctx)}
    </Box>
  );
}
