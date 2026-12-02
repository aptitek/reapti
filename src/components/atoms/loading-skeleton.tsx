import type { ReactElement } from 'react';
import { M3eLoadingIndicator } from '@m3e/react/loading-indicator';
import { Box } from 'styled-system/jsx';
import type { ItemGridElevation } from '../../theme/item-grid-state';

export type LoadingSkeletonVariant = 'card' | 'timeline' | 'schedule' | 'map';

export type LoadingSkeletonProps = {
  readonly variant?: LoadingSkeletonVariant;
  readonly elevation?: ItemGridElevation;
  readonly className?: string;
  readonly dataTestId?: string;
};

const rootCls = (v: LoadingSkeletonVariant, c?: string) => {
  const base = v === 'timeline' ? 'tl_item m3e_skel' : 'm3e_skel';
  return c ? `${base} ${c}` : base;
};

const renderIndicator = () => (
  <M3eLoadingIndicator
    variant="contained"
    className="m3e_skel_indicator"
    aria-hidden="true"
  />
);

const renderCardBones = () => (
  <>
    <Box className="m3e_skel_media m3e_skel_bone">{renderIndicator()}</Box>
    <Box className="m3e_skel_stack">
      <Box className="m3e_skel_title m3e_skel_bone" />
      <Box className="m3e_skel_line m3e_skel_bone" />
      <Box className="m3e_skel_pill m3e_skel_bone" />
    </Box>
  </>
);

const renderTimelineBones = () => (
  <>
    <Box className="tl_stack">
      <Box className="tl_card m3e_skel_tl_card">
        <Box className="m3e_skel_title m3e_skel_bone" />
        <Box className="m3e_skel_line m3e_skel_bone" />
      </Box>
    </Box>
    <Box className="tl_axis">
      <Box className="tl_line" />
      <Box className="tl_node m3e_skel_tl_node m3e_skel_bone">
        <Box className="m3e_skel_tl_dot" />
      </Box>
      <Box className="tl_line" />
    </Box>
    <Box className="tl_lbl m3e_skel_tl_lbl m3e_skel_bone" />
  </>
);

const renderScheduleBones = () => (
  <>
    <Box className="m3e_skel_sch_head">
      <Box className="m3e_skel_pill m3e_skel_bone" />
      {renderIndicator()}
    </Box>
    <Box className="m3e_skel_sch_grid">
      <Box className="m3e_skel_sch_block m3e_skel_bone" />
      <Box className="m3e_skel_sch_block m3e_skel_bone" />
      <Box className="m3e_skel_sch_block m3e_skel_bone" />
    </Box>
  </>
);

const renderMapBones = () => (
  <>
    <Box className="m3e_skel_map_canvas m3e_skel_bone">{renderIndicator()}</Box>
    <Box className="m3e_skel_map_rail">
      <Box className="m3e_skel_map_btn m3e_skel_bone" />
      <Box className="m3e_skel_map_btn m3e_skel_bone" />
    </Box>
  </>
);

const BONES: Readonly<Record<LoadingSkeletonVariant, () => ReactElement>> = {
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

const resolveElev = (p: LoadingSkeletonProps) => String(p.elevation ?? 1);
const resolveTid = (p: LoadingSkeletonProps) =>
  p.dataTestId ?? 'loading-skeleton';

export function LoadingSkeleton(props: LoadingSkeletonProps): ReactElement {
  const variant = props.variant ?? 'card';
  return (
    <Box
      className={rootCls(variant, props.className)}
      role={ROLES[variant]}
      aria-hidden="true"
      data-variant={variant}
      data-elevation={resolveElev(props)}
      data-testid={resolveTid(props)}
    >
      {BONES[variant]()}
    </Box>
  );
}
