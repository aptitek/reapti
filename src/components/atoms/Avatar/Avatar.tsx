import { forwardRef, useState, useCallback, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import PersonRoundedIcon from '@mui/icons-material/PersonRounded';
import type { AvatarProps } from './Avatar.types.js';
import { AvatarRoot, BiometricReticle, FallbackAvatarHolder } from './Avatar.styles.js';
import ShapeDefs from './ShapeDefs.js';
import { getRoleAvatarShape, resolveShapeStyle } from '../../../tokens/shapes.js';

export function isUnnamedUser(name?: string): boolean {
  if (typeof name !== 'string') return true;
  const trimmed = name.trim();
  if (trimmed.length === 0) return true;
  if (/^new\s+/i.test(trimmed)) return true;
  if (/\(pending\s+onboarding\)/i.test(trimmed)) return true;
  if (/^(student|teacher|admin|guest|user|unnamed|anonymous)$/i.test(trimmed)) {
    return true;
  }
  return false;
}

function extractTwoLetterInitials(parts: string[]): string | null {
  if (parts.length === 0) return null;
  const first = parts[0];
  if (parts.length === 1) {
    return typeof first === 'string' && first.length > 0 ? first.slice(0, 2).toUpperCase() : null;
  }
  const last = parts[parts.length - 1];
  if (
    typeof first === 'string' &&
    typeof last === 'string' &&
    first.length > 0 &&
    last.length > 0
  ) {
    return (first.charAt(0) + last.charAt(0)).toUpperCase();
  }
  return null;
}

export function getAvatarInitials(name?: string, alt?: string): string | null {
  const candidateName = typeof name === 'string' && name.trim().length > 0 ? name.trim() : '';
  const candidateAlt =
    typeof alt === 'string' && alt.trim().length > 0 && alt.trim() !== 'Avatar' ? alt.trim() : '';
  const target = candidateName.length > 0 ? candidateName : candidateAlt;

  if (target.length === 0 || isUnnamedUser(target)) return null;
  const parts = target.split(/\s+/).filter(Boolean);
  return extractTwoLetterInitials(parts);
}

function isDefaultGithubAvatar(url?: string | null): boolean {
  if (typeof url !== 'string' || url.length === 0) return false;
  return (
    url.includes('avatars.githubusercontent.com/u/0') ||
    url.includes('github.com/images/modules/logos_page/GitHub-Mark')
  );
}

interface RenderAvatarContentOptions {
  src?: string | undefined;
  altText: string;
  hasImgError: boolean;
  onImgError: () => void;
  children?: ReactNode | undefined;
  initials?: string | null | undefined;
  placeholderIcon?: ReactNode | undefined;
}

function renderFallbackContent(
  children?: ReactNode,
  initials?: string | null,
  placeholderIcon?: ReactNode,
  isDefaultGithub = false,
): ReactNode {
  if (children !== undefined && children !== null) {
    return children;
  }
  if (typeof initials === 'string' && initials.length > 0 && !isDefaultGithub) {
    return (
      <FallbackAvatarHolder data-testid="avatar-initials-holder">{initials}</FallbackAvatarHolder>
    );
  }
  if (placeholderIcon !== undefined && placeholderIcon !== null) {
    return <FallbackAvatarHolder>{placeholderIcon}</FallbackAvatarHolder>;
  }
  return (
    <FallbackAvatarHolder data-testid="avatar-placeholder-holder">
      <PersonRoundedIcon data-testid="avatar-mdi-placeholder" />
    </FallbackAvatarHolder>
  );
}

function renderAvatarContent(options: RenderAvatarContentOptions): ReactNode {
  const { src, altText, hasImgError, onImgError, children, initials, placeholderIcon } = options;
  const isDefaultGithub = isDefaultGithubAvatar(src);

  if (typeof src === 'string' && src.length > 0 && !hasImgError && !isDefaultGithub) {
    return (
      <Box
        component="img"
        src={src}
        alt={altText}
        crossOrigin="anonymous"
        loading="lazy"
        onError={onImgError}
      />
    );
  }

  return renderFallbackContent(children, initials, placeholderIcon, isDefaultGithub);
}

export function resolveAvatarShape(shape?: AvatarProps['shape'], role?: string | null) {
  if (shape !== undefined) return shape;
  if (typeof role === 'string' && role.length > 0) return getRoleAvatarShape(role);
  return 'circular';
}

const SVG_UNIT_VIEWBOX = '0 0 1 1';
const SVG_PRESERVE_NONE = 'none';
const SVG_FILL_NONE = 'none';
const SVG_VECTOR_EFFECT_NON_SCALING = 'non-scaling-stroke';

function parseBorder(borderStr?: string) {
  if (typeof borderStr !== 'string' || borderStr.length === 0 || borderStr === 'none') {
    return null;
  }
  const match = borderStr.trim().match(/^(\d+(?:\.\d+)?(?:px)?)\s+([a-zA-Z]+)\s+(.+)$/);
  if (match !== null && typeof match[1] === 'string' && typeof match[3] === 'string') {
    const width = parseFloat(match[1]);
    const color = match[3];
    return { width: Number.isNaN(width) ? 1 : width, color };
  }
  return { width: 1, color: borderStr };
}

function AvatarShapeBorder({ pathData, border }: { pathData: string; border: string }) {
  const parsed = parseBorder(border);
  if (parsed === null) return null;
  return (
    <Box
      component="svg"
      viewBox={SVG_UNIT_VIEWBOX}
      preserveAspectRatio={SVG_PRESERVE_NONE}
      aria-hidden="true"
      sx={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 1,
      }}
    >
      <path
        d={pathData}
        fill={SVG_FILL_NONE}
        stroke={parsed.color}
        strokeWidth={parsed.width}
        vectorEffect={SVG_VECTOR_EFFECT_NON_SCALING}
      />
    </Box>
  );
}

function resolveAvatarMeta({
  shape,
  role,
  borderRadius,
  border,
  testId,
  dataTestId,
}: {
  shape?: AvatarProps['shape'];
  role?: string | null | undefined;
  borderRadius?: number | string | undefined;
  border?: string | undefined;
  testId?: string | undefined;
  dataTestId?: string | undefined;
}) {
  const resolvedShape = resolveAvatarShape(shape, role);
  const shapeStyle = resolveShapeStyle(resolvedShape, borderRadius);
  const isClipped = typeof shapeStyle.clipPath === 'string' && shapeStyle.clipPath.length > 0;
  const resolvedTestId =
    typeof testId === 'string' && testId.length > 0
      ? testId
      : typeof dataTestId === 'string' && dataTestId.length > 0
        ? dataTestId
        : 'avatar';

  const shapeBorderPathData =
    typeof border === 'string' &&
    border.length > 0 &&
    typeof shapeStyle.pathData === 'string' &&
    shapeStyle.pathData.length > 0
      ? shapeStyle.pathData
      : undefined;

  return { resolvedShape, shapeStyle, isClipped, resolvedTestId, shapeBorderPathData };
}

function useAvatarImgState(src?: string) {
  const [prevSrc, setPrevSrc] = useState(src);
  const [hasImgError, setHasImgError] = useState(false);

  if (src !== prevSrc) {
    setPrevSrc(src);
    setHasImgError(false);
  }

  const onImgError = useCallback(() => {
    setHasImgError(true);
  }, []);

  return { hasImgError, onImgError };
}

export const Avatar = forwardRef<HTMLDivElement, AvatarProps>(function AvatarComponent(props, ref) {
  const {
    src,
    alt,
    name,
    role,
    isPortrait = true,
    showReticle = false,
    shape,
    height,
    width,
    aspectRatio,
    borderRadius,
    border,
    className,
    testId,
    'data-testid': dataTestId,
    objectFit,
    children,
    placeholderIcon,
    overlay,
  } = props;

  const { hasImgError, onImgError } = useAvatarImgState(src);

  const { resolvedShape, isClipped, resolvedTestId, shapeBorderPathData } = resolveAvatarMeta({
    shape,
    role,
    borderRadius,
    border,
    testId,
    dataTestId,
  });

  const initials = getAvatarInitials(name, alt);
  const altText = typeof alt === 'string' && alt.length > 0 ? alt : '';

  const content = renderAvatarContent({
    src,
    altText,
    hasImgError,
    onImgError,
    children,
    initials,
    placeholderIcon,
  });

  return (
    <>
      <ShapeDefs />
      <AvatarRoot
        ref={ref}
        isPortrait={isPortrait}
        customHeight={height}
        customWidth={width}
        customRatio={aspectRatio}
        customRadius={borderRadius}
        customBorder={isClipped ? undefined : border}
        shapePreset={resolvedShape}
        customObjectFit={objectFit}
        className={className}
        data-testid={resolvedTestId}
        data-shape={resolvedShape}
      >
        {content}
        {overlay}
        {showReticle && <BiometricReticle />}
        {shapeBorderPathData !== undefined && border !== undefined && (
          <AvatarShapeBorder border={border} pathData={shapeBorderPathData} />
        )}
      </AvatarRoot>
    </>
  );
});

Avatar.displayName = 'Avatar';

export { ShapeDefs };
export default Avatar;
