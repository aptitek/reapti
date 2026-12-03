import { M3eLoadingIndicator } from '@m3e/react/loading-indicator';
import { M3eSkeleton, type SkeletonAnimation } from '@m3e/react/skeleton';
import type { ReactElement } from 'react';
import { cx } from 'styled-system/css';
import { Box } from 'styled-system/jsx';
import type { ItemGridElevation } from '../../theme/item-grid-state';

export type LoadingSkeletonVariant = 'card' | 'timeline' | 'schedule' | 'map';

export type LoadingSkeletonProps = {
  readonly variant?: LoadingSkeletonVariant;
  readonly elevation?: ItemGridElevation;
  readonly animation?: SkeletonAnimation;
  readonly className?: string;
  readonly dataTestId?: string;
};

const renderIndicator = () => (
  <M3eLoadingIndicator
    variant="contained"
    className="m3e_skel_indicator"
    aria-hidden="true"
  />
);

const bone = (cls: string, anim: SkeletonAnimation) => (
  <M3eSkeleton animation={anim} shape="rounded" className={cls} />
);

const renderCardBones = (anim: SkeletonAnimation) => (
  <>
    <Box className="m3e_skel_media m3e_skel_bone">{renderIndicator()}</Box>
    <Box className="m3e_skel_stack">
      {bone('m3e_skel_title m3e_skel_bone', anim)}
      {bone('m3e_skel_line m3e_skel_bone', anim)}
      {bone('m3e_skel_pill m3e_skel_bone', anim)}
    </Box>
  </>
);

const renderTimelineBones = (anim: SkeletonAnimation) => (
  <>
    <Box className="tl_stack">
      <Box className="tl_card m3e_skel_tl_card">
        {bone('m3e_skel_title m3e_skel_bone', anim)}
        {bone('m3e_skel_line m3e_skel_bone', anim)}
      </Box>
    </Box>
    <Box className="tl_axis">
      <Box className="tl_line" />
      <Box className="tl_node m3e_skel_tl_node m3e_skel_bone">
        <Box className="m3e_skel_tl_dot" />
      </Box>
      <Box className="tl_line" />
    </Box>
    {bone('tl_lbl m3e_skel_tl_lbl m3e_skel_bone', anim)}
  </>
);

const renderScheduleBones = (anim: SkeletonAnimation) => (
  <>
    <Box className="m3e_skel_sch_head">
      {bone('m3e_skel_pill m3e_skel_bone', anim)}
      {renderIndicator()}
    </Box>
    <Box className="m3e_skel_sch_grid">
      {bone('m3e_skel_sch_block m3e_skel_bone', anim)}
      {bone('m3e_skel_sch_block m3e_skel_bone', anim)}
      {bone('m3e_skel_sch_block m3e_skel_bone', anim)}
    </Box>
  </>
);

const renderMapBones = (anim: SkeletonAnimation) => (
  <>
    <Box className="m3e_skel_map_canvas m3e_skel_bone">{renderIndicator()}</Box>
    <Box className="m3e_skel_map_rail">
      {bone('m3e_skel_map_btn m3e_skel_bone', anim)}
      {bone('m3e_skel_map_btn m3e_skel_bone', anim)}
    </Box>
  </>
);

const BONES: Readonly<
  Record<LoadingSkeletonVariant, (anim: SkeletonAnimation) => ReactElement>
> = {
  card: renderCardBones,
  timeline: renderTimelineBones,
  schedule: renderScheduleBones,
  map: renderMapBones,
};

const ROLES: Readonly<Record<LoadingSkeletonVariant, 'listitem' | undefined>> =
  {
    card: 'listitem',
    timeline: 'listitem',
    schedule: undefined,
    map: undefined,
  };

const resolveRootCls = (v: LoadingSkeletonVariant, cls?: string) =>
  cx(v === 'timeline' ? 'tl_item' : undefined, 'm3e_skel', cls);

const DEFAULT_ANIM: SkeletonAnimation = 'wave';

const resolveAnim = (anim?: SkeletonAnimation): SkeletonAnimation =>
  anim ?? DEFAULT_ANIM;

const resolveMeta = (p: LoadingSkeletonProps) => ({
  elev: String(p.elevation ?? 1),
  tid: p.dataTestId ?? 'loading-skeleton',
  anim: resolveAnim(p.animation),
});

export function LoadingSkeleton(props: LoadingSkeletonProps): ReactElement {
  const variant = props.variant ?? 'card';
  const meta = resolveMeta(props);
  return (
    <Box
      className={resolveRootCls(variant, props.className)}
      role={ROLES[variant]}
      aria-hidden="true"
      data-variant={variant}
      data-elevation={meta.elev}
      data-testid={meta.tid}
    >
      {BONES[variant](meta.anim)}
    </Box>
  );
}
