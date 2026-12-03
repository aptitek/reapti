import type { ReactElement, ReactNode } from 'react';
import { Box } from 'styled-system/jsx';
import { resolveA11yString } from '../../i18n/strings';
import {
  flipCardMotion,
  type FlipCardClickEvent,
  type FlipCardHost,
  type FlipCardKeyEvent,
  type FlipCardPointerEvent,
  type FlipCardProps,
} from '../../theme/flip-card-motion';

type FlipCardElement = ReactElement<{
  readonly ref?: (el: FlipCardHost | null) => void;
  readonly onClick?: (e: FlipCardClickEvent) => void;
  readonly onKeyDown?: (e: FlipCardKeyEvent) => void;
  readonly onPointerMove?: (e: FlipCardPointerEvent) => void;
  readonly onPointerLeave?: (e: {
    readonly currentTarget?: FlipCardHost | null;
  }) => void;
}>;

const resolveAria = (p: FlipCardProps) =>
  p.ariaLabel || resolveA11yString(p.locale, 'flipCardLabel');
const resolveRootCls = (x?: string) =>
  x ? `flip-card flip_card_root ${x}` : 'flip-card flip_card_root';
const resolveFaceCls = (s: 'front' | 'back', away: boolean) =>
  `flip_card_face flip_card_${s}${away ? ' is-facing-away' : ''}`;
const faceHidden = (away: boolean) => (away ? 'true' : undefined);
const resolveTestId = (p: FlipCardProps) => p.dataTestId ?? 'flip-card';
const leave = (
  p: FlipCardProps,
  e: { readonly currentTarget?: FlipCardHost | null }
) => flipCardMotion.handlePointerLeave(p, e.currentTarget);

const pickSide = <T,>(side: 'front' | 'back', f: T, b: T): T =>
  side === 'front' ? f : b;

const buildFaceSpec = (
  p: FlipCardProps,
  side: 'front' | 'back',
  flipped: boolean
) => ({
  side,
  content: pickSide(side, p.frontContent, p.backContent),
  facingAway: pickSide(side, flipped, !flipped),
  elevation: p.elevation ?? 2,
  showSheen: flipCardMotion.resolveCardFlags(p).showSheen,
  showHolo: Boolean(pickSide(side, p.showHolo, p.showHoloBack)),
  shineBorder: Boolean(p.shineBorder),
  hasMask: Boolean(pickSide(side, p.holoMaskImage, p.holoMaskImageBack)),
  testId: resolveTestId(p),
});

type FaceSpec = ReturnType<typeof buildFaceSpec>;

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
  const p = `${s.testId}-${s.side}`;
  return (
    <Box
      className={resolveFaceCls(s.side, s.facingAway)}
      data-elevation={s.elevation}
      data-testid={p}
      aria-hidden={faceHidden(s.facingAway)}
    >
      {s.content}
      {renderHolo(s)}
      {renderOverlay(s.showSheen, 'flip_card_sheen', `${p}-sheen`)}
      {renderOverlay(s.shineBorder, 'flip_card_shine', `${p}-shine`)}
    </Box>
  );
}

function renderBody(props: FlipCardProps, flipped: boolean): ReactNode {
  const id = resolveTestId(props);
  return (
    <Box className="flip_card_tilt" data-testid={`${id}-tilt`}>
      <Box className="flip_card_flip" data-testid={`${id}-flip`}>
        {renderCardFace(buildFaceSpec(props, 'front', flipped))}
        {props.backContent
          ? renderCardFace(buildFaceSpec(props, 'back', flipped))
          : null}
      </Box>
    </Box>
  );
}

function renderInteractive(
  props: FlipCardProps,
  flipped: boolean
): FlipCardElement {
  return (
    <Box
      ref={(el) => flipCardMotion.syncCardHost(el, props, flipped)}
      id={props.id}
      role="button"
      tabIndex={0}
      className={resolveRootCls(props.className)}
      aria-label={resolveAria(props)}
      aria-expanded={flipped}
      data-interactive="true"
      data-flipped={String(flipped)}
      data-transparent={String(Boolean(props.isTransparent))}
      data-shine-border={String(Boolean(props.shineBorder))}
      data-hovering="false"
      data-testid={resolveTestId(props)}
      onClick={(e) => flipCardMotion.handleClick(props, e)}
      onKeyDown={(e) => flipCardMotion.handleKeyDown(props, e)}
      onPointerMove={(e) => flipCardMotion.handlePointerMove(props, e)}
      onPointerLeave={(e) => leave(props, e)}
    >
      {renderBody(props, flipped)}
    </Box>
  );
}

function renderStatic(props: FlipCardProps, flipped: boolean): FlipCardElement {
  const testId = resolveTestId(props);
  return (
    <Box
      role="region"
      data-testid={testId}
      id={props.id}
      aria-label={resolveAria(props)}
      className={resolveRootCls(props.className)}
      data-hovering="false"
      data-interactive="false"
      data-transparent={String(Boolean(props.isTransparent))}
      data-shine-border={String(Boolean(props.shineBorder))}
      data-flipped={String(flipped)}
      ref={(el) => flipCardMotion.syncCardHost(el, props, flipped)}
      onPointerLeave={(e) => leave(props, e)}
      onPointerMove={(e) => flipCardMotion.handlePointerMove(props, e)}
    >
      {renderBody(props, flipped)}
    </Box>
  );
}

export function FlipCard(props: FlipCardProps): FlipCardElement {
  const flipped = props.isFlipped ?? Boolean(props.defaultFlipped);
  return flipCardMotion.resolveCardFlags(props).canFlip
    ? renderInteractive(props, flipped)
    : renderStatic(props, flipped);
}
