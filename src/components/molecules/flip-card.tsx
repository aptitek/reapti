import type { ReactElement, ReactNode } from 'react';
import { Box } from 'styled-system/jsx';
import { resolveA11yString } from '../../i18n/strings';
import { FancyBorder } from '../atoms/fancy-border';
import {
  flipCardMotion,
  type FlipCardClickEvent,
  type FlipCardHost,
  type FlipCardKeyEvent,
  type FlipCardPointerEvent,
  type FlipCardProps,
} from '../../theme/flip-card-motion';

type HostEvt = { readonly currentTarget?: FlipCardHost | null };
type FlipCardElement = ReactElement<{
  readonly ref?: (el: FlipCardHost | null) => void;
  readonly onClick?: (e: FlipCardClickEvent) => void;
  readonly onKeyDown?: (e: FlipCardKeyEvent) => void;
  readonly onPointerMove?: (e: FlipCardPointerEvent) => void;
  readonly onPointerLeave?: (e: HostEvt) => void;
}>;
type RootArgs = Readonly<{ p: FlipCardProps; flipped: boolean }>;
type FaceSpec = ReturnType<typeof flipCardMotion.buildFaceSpec>;

const resolveAria = (p: FlipCardProps) =>
  p.ariaLabel || resolveA11yString(p.locale, 'flipCardLabel');
const resolveRootCls = (x?: string) =>
  x ? `flip-card flip_card_root ${x}` : 'flip-card flip_card_root';
const resolveFaceCls = (s: 'front' | 'back', away: boolean) =>
  `flip_card_face flip_card_${s}${away ? ' is-facing-away' : ''}`;
const faceHidden = (away: boolean) => (away ? 'true' : undefined);
const resolveTestId = (p: FlipCardProps) => p.dataTestId ?? 'flip-card';
const leave = (p: FlipCardProps, e: HostEvt) =>
  flipCardMotion.handlePointerLeave(p, e.currentTarget);

const renderOverlay = (show: boolean, cls: string, tid: string): ReactNode =>
  show ? <Box className={cls} data-testid={tid} aria-hidden="true" /> : null;

const renderHolo = (s: FaceSpec): ReactNode =>
  s.showHolo ? (
    <Box
      className="flip_card_holo"
      data-has-mask={String(s.hasMask)}
      data-testid={`${s.testId}-${s.side}-holo`}
      aria-hidden="true"
    />
  ) : null;

function renderCardFace(s: FaceSpec): ReactNode {
  const tid = `${s.testId}-${s.side}`;
  const showSheen = flipCardMotion.resolveCardFlags(s.p).showSheen;
  return (
    <Box
      className={resolveFaceCls(s.side, s.facingAway)}
      data-elevation={s.p.elevation ?? 2}
      data-testid={tid}
      aria-hidden={faceHidden(s.facingAway)}
    >
      {s.content}
      {renderHolo(s)}
      {renderOverlay(s.showFiligree, 'flip_card_filigree', `${tid}-filigree`)}
      {renderOverlay(showSheen, 'flip_card_sheen', `${tid}-sheen`)}
      <FancyBorder
        active={Boolean(s.p.shineBorder)}
        paused={s.facingAway}
        borderWidth={s.p.shineBorderWidth}
        shineDuration={s.p.shineDuration}
        colors={s.p.shineColors}
        radius={flipCardMotion.resolveRadius(s.p.size)}
        dataTestId={`${tid}-shine`}
      />
    </Box>
  );
}

const renderBody = (props: FlipCardProps, flipped: boolean): ReactNode => {
  const id = resolveTestId(props);
  return (
    <Box className="flip_card_tilt" data-testid={`${id}-tilt`}>
      <Box className="flip_card_flip" data-testid={`${id}-flip`}>
        {renderCardFace(flipCardMotion.buildFaceSpec(props, 'front', flipped))}
        {props.backContent
          ? renderCardFace(flipCardMotion.buildFaceSpec(props, 'back', flipped))
          : null}
      </Box>
    </Box>
  );
};

const renderInteractive = ({ p, flipped }: RootArgs): FlipCardElement => (
  <Box
    ref={(el) => flipCardMotion.syncCardHost(el, p, flipped)}
    id={p.id}
    role="button"
    tabIndex={0}
    className={resolveRootCls(p.className)}
    aria-label={resolveAria(p)}
    aria-expanded={flipped}
    data-interactive="true"
    data-size={p.size ?? 'full'}
    data-finish={p.finish ?? 'clean'}
    data-flipped={String(flipped)}
    data-transparent={String(Boolean(p.isTransparent))}
    data-shine-border={String(Boolean(p.shineBorder))}
    data-hovering="false"
    data-testid={resolveTestId(p)}
    onClick={(e) => flipCardMotion.handleClick(p, e)}
    onKeyDown={(e) => flipCardMotion.handleKeyDown(p, e)}
    onPointerMove={(e) => flipCardMotion.handlePointerMove(p, e)}
    onPointerLeave={(e) => leave(p, e)}
  >
    {renderBody(p, flipped)}
  </Box>
);

const renderStatic = ({ p, flipped }: RootArgs): FlipCardElement => (
  <Box
    ref={(el) => flipCardMotion.syncCardHost(el, p, flipped)}
    id={p.id}
    role="region"
    className={resolveRootCls(p.className)}
    aria-label={resolveAria(p)}
    data-interactive="false"
    data-size={p.size ?? 'full'}
    data-finish={p.finish ?? 'clean'}
    data-flipped={String(flipped)}
    data-transparent={String(Boolean(p.isTransparent))}
    data-shine-border={String(Boolean(p.shineBorder))}
    data-hovering="false"
    data-testid={resolveTestId(p)}
    onPointerLeave={(e) => leave(p, e)}
    onPointerMove={(e) => flipCardMotion.handlePointerMove(p, e)}
  >
    {renderBody(p, flipped)}
  </Box>
);

export function FlipCard(props: FlipCardProps): FlipCardElement {
  const flipped = props.isFlipped ?? Boolean(props.defaultFlipped);
  return flipCardMotion.resolveCardFlags(props).canFlip
    ? renderInteractive({ p: props, flipped })
    : renderStatic({ p: props, flipped });
}
