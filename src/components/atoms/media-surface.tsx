import { M3eIcon } from '@m3e/react/icon';
import { M3eLoadingIndicator } from '@m3e/react/loading-indicator';
import { M3eShape, type ShapeName } from '@m3e/react/shape';
import { createElement, type ReactElement } from 'react';
import { cx } from 'styled-system/css';
import { Box } from 'styled-system/jsx';
import { mediaSurface } from 'styled-system/recipes';

export type MediaSurfaceMode = 'loading' | 'image' | 'initials' | 'icon';

export interface MediaSurfaceProps {
  readonly mode: MediaSurfaceMode;
  readonly src?: string;
  readonly alt?: string;
  readonly initials?: string;
  readonly icon?: string;
  readonly shape?: ShapeName;
  readonly onLoad?: () => void;
  readonly onError?: () => void;
  readonly className?: string;
  readonly dataTestId?: string;
}

type SurfaceStyles = ReturnType<typeof mediaSurface>;
const DEFAULT_FALLBACK_ICON = 'person';

const renderIconFallback = (
  props: MediaSurfaceProps,
  styles: SurfaceStyles,
  tid: string
): ReactElement => {
  const iconName = props.icon ?? DEFAULT_FALLBACK_ICON;
  return (
    <Box className={styles.fallback} data-testid={`${tid}-icon`}>
      <M3eIcon name={iconName} aria-hidden="true" />
    </Box>
  );
};

const renderLoading = (
  _props: MediaSurfaceProps,
  styles: SurfaceStyles,
  tid: string
): ReactElement => (
  <Box className={styles.fallback} data-testid={`${tid}-loading`}>
    <M3eLoadingIndicator variant="contained" aria-hidden="true" />
  </Box>
);

const renderImage = (
  props: MediaSurfaceProps,
  styles: SurfaceStyles,
  tid: string
): ReactElement => {
  if (!props.src) return renderIconFallback(props, styles, tid);
  return createElement('img', {
    src: props.src,
    alt: props.alt ?? '',
    draggable: false,
    className: styles.image,
    'data-testid': `${tid}-img`,
    onLoad: props.onLoad,
    onError: props.onError,
  });
};

const renderInitials = (
  props: MediaSurfaceProps,
  styles: SurfaceStyles,
  tid: string
): ReactElement => {
  if (!props.initials) return renderIconFallback(props, styles, tid);
  return (
    <Box
      className={cx(styles.fallback, styles.initials)}
      data-testid={`${tid}-initials`}
    >
      {props.initials}
    </Box>
  );
};

const MODE_RENDERERS: Readonly<
  Record<
    MediaSurfaceMode,
    (p: MediaSurfaceProps, s: SurfaceStyles, tid: string) => ReactElement
  >
> = {
  loading: renderLoading,
  image: renderImage,
  initials: renderInitials,
  icon: renderIconFallback,
};

export function MediaSurface(props: MediaSurfaceProps): ReactElement {
  const styles = mediaSurface();
  const tid = props.dataTestId ?? 'media-surface';
  const inner = MODE_RENDERERS[props.mode](props, styles, tid);
  const content = props.shape ? (
    <M3eShape name={props.shape} data-testid={`${tid}-shape`}>
      {inner}
    </M3eShape>
  ) : (
    inner
  );
  return (
    <Box
      className={cx(styles.root, props.className)}
      data-mode={props.mode}
      data-testid={tid}
    >
      {content}
    </Box>
  );
}
