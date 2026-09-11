import React, {
  useCallback,
  useRef,
  useState,
  useEffect,
  useId,
  useImperativeHandle,
  type RefObject,
} from 'react';
import Button, { type ButtonProps } from '@mui/material/Button';
import Box, { type BoxProps } from '@mui/material/Box';
import { styled, alpha, useTheme, type Theme, type SxProps } from '@mui/material/styles';
import {
  motion,
  useMotionValue,
  animate,
  useAnimation,
  type AnimationPlaybackControls,
  type MotionValue,
} from 'framer-motion';
import {
  EXPRESSIVE_SHAPE_CATALOG,
  resolveShapeStyle,
  type ExpressiveShapeName,
} from '../../../tokens/shapes.js';
import { M3_SPACINGS, M3_STROKES } from '../../../tokens/spacing.js';
import { M3_SPRINGS, M3_MOTION_EASINGS } from '../../../tokens/motion.js';

const MotionBox = motion.create(Box);

const HoldButtonWrapper = styled(MotionBox)<BoxProps>(() => ({
  position: 'relative',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  overflow: 'visible',
  verticalAlign: 'middle',
}));

interface StyledHoldButtonProps extends ButtonProps {
  $clipPath?: string | undefined;
  $borderRadius?: string | number | undefined;
  $aspectRatio?: string | undefined;
  $minDimension?: number | undefined;
  $isGeometric?: boolean | undefined;
}

const StyledHoldButton = styled(Button, {
  shouldForwardProp: (prop) =>
    prop !== '$clipPath' &&
    prop !== '$borderRadius' &&
    prop !== '$aspectRatio' &&
    prop !== '$minDimension' &&
    prop !== '$isGeometric',
})<StyledHoldButtonProps>(
  ({ $clipPath, $borderRadius, $aspectRatio, $minDimension, $isGeometric }) => ({
    position: 'relative',
    overflow: 'hidden',
    zIndex: 1,
    width: '100%',
    height: '100%',
    minWidth: $minDimension ?? 'unset',
    minHeight: $minDimension ?? 'unset',
    ...(typeof $aspectRatio === 'string' ? { aspectRatio: $aspectRatio } : {}),
    ...(typeof $borderRadius === 'string' || typeof $borderRadius === 'number'
      ? { borderRadius: $borderRadius }
      : {}),
    ...(typeof $clipPath === 'string' ? { clipPath: $clipPath } : {}),
    ...($isGeometric === true
      ? {
          padding: 0,
          boxShadow: 'none !important',
          '&.MuiButton-root:hover': {
            boxShadow: 'none !important',
          },
        }
      : {}),
  }),
);

const SvgBorderContainer = styled('svg', {
  shouldForwardProp: (prop) => prop !== 'color' && prop !== 'offset',
})<{ color?: string; offset?: number }>(({ theme, color, offset = 0 }) => ({
  position: 'absolute',
  top: -offset,
  left: -offset,
  width: `calc(100% + ${offset * 2}px)`,
  height: `calc(100% + ${offset * 2}px)`,
  overflow: 'visible',
  pointerEvents: 'none',
  zIndex: 3,
  filter: `drop-shadow(0 0 4px ${alpha(color ?? theme.palette.primary.main, 0.6)})`,
}));

const HiddenDefsSvg = styled('svg')({
  position: 'absolute',
  width: 0,
  height: 0,
  overflow: 'hidden',
  pointerEvents: 'none',
});

const SVG_FILL_NONE = 'none';

export interface HoldButtonProps extends Omit<
  ButtonProps,
  'onAnimationStart' | 'onDragStart' | 'onDragEnd' | 'onDrag'
> {
  /** Callback fired when the button is held for the required duration */
  onHoldComplete: () => void;
  /** Hold duration in milliseconds (default: 1000) */
  holdTime?: number | undefined;
  /** Thickness of the animated outline line stroke in pixels (default: 4 from M3_STROKES.heavy) */
  borderThickness?: number | undefined;
  /** Distance/gap between the button boundary and the outer outline in pixels (default: 4 from M3_SPACINGS.micro) */
  outlineGap?: number | undefined;
  /** M3 Expressive shape name or standard radius token */
  shape?: ExpressiveShapeName | (string & {}) | undefined;
  /** Optional sx props to customize the outer wrapper element */
  wrapperSx?: SxProps<Theme> | undefined;
}

function triggerHaptic(type: 'light' | 'medium' | 'heavy') {
  if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
    if (type === 'light') {
      navigator.vibrate(10);
    } else if (type === 'medium') {
      navigator.vibrate(20);
    } else {
      navigator.vibrate([30, 50, 30]);
    }
  }
}

function resolvePaletteColor(theme: Theme, color?: string): string {
  if (typeof color === 'string' && color in theme.palette) {
    const pal = (theme.palette as unknown as Record<string, { main?: string }>)[color];
    if (pal !== undefined && typeof pal.main === 'string') {
      return pal.main;
    }
  }
  return theme.palette.primary.main;
}

function getIconButtonDimension(size?: 'small' | 'medium' | 'large'): number {
  if (size === 'small') return 40;
  if (size === 'large') return 64;
  return 56;
}

interface RectBounds {
  x: number;
  y: number;
  w: number;
  h: number;
}

function scaleNormalizedPath(pathStr: string, bounds: RectBounds): string {
  const { x, y, w, h } = bounds;
  return pathStr.replace(
    /([A-DF-Za-df-z])([^A-DF-Za-df-z]*)/g,
    (_, cmd: string, coordsStr: string) => {
      const trimmed = coordsStr.trim();
      if (!trimmed) return cmd;
      const nums = trimmed.match(/-?[0-9]*\.?[0-9]+(?:e[-+]?[0-9]+)?/gi) ?? [];
      const scaled: string[] = [];
      for (let i = 0; i < nums.length; i += 2) {
        const nx = nums[i];
        const ny = nums[i + 1];
        if (nx !== undefined && ny !== undefined) {
          const px = Number((parseFloat(nx) * w + x).toFixed(2));
          const py = Number((parseFloat(ny) * h + y).toFixed(2));
          scaled.push(`${px} ${py}`);
        } else if (nx !== undefined) {
          scaled.push(nx);
        }
      }
      return `${cmd}${scaled.join(' ')}`;
    },
  );
}

function getRoundedRectPath(bounds: RectBounds, radius: number): string {
  const { x, y, w, h } = bounds;
  if (w <= 0 || h <= 0) return '';
  const r = Math.max(0, Math.min(radius, w / 2, h / 2));
  if (r <= 0) {
    return `M ${x} ${y} H ${x + w} V ${y + h} H ${x} Z`;
  }
  return `M ${x + r} ${y} H ${x + w - r} A ${r} ${r} 0 0 1 ${x + w} ${y + r} V ${y + h - r} A ${r} ${r} 0 0 1 ${x + w - r} ${y + h} H ${x + r} A ${r} ${r} 0 0 1 ${x} ${y + h - r} V ${y + r} A ${r} ${r} 0 0 1 ${x + r} ${y} Z`;
}

function useButtonMeasure(elementRef: RefObject<HTMLButtonElement | null>) {
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });
  const [computedBorderRadius, setComputedBorderRadius] = useState(8);

  const measure = useCallback(() => {
    const el = elementRef.current;
    if (!el) return;
    const width = el.offsetWidth || el.getBoundingClientRect().width;
    const height = el.offsetHeight || el.getBoundingClientRect().height;
    const style = window.getComputedStyle(el);
    const borderRadiusValue = parseFloat(style.borderRadius) || 8;
    if (width > 0 && height > 0) {
      setDimensions({ width, height });
      setComputedBorderRadius(borderRadiusValue);
    }
  }, [elementRef]);

  useEffect(() => {
    measure();
    const el = elementRef.current;
    if (!el) return;
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => {
      observer.disconnect();
    };
  }, [measure, elementRef]);

  return { dimensions, computedBorderRadius };
}

interface UseHoldGestureParams {
  holdTime: number;
  disabled: boolean;
  onHoldComplete: () => void;
  buttonControls: ReturnType<typeof useAnimation>;
}

function useHoldGesture({
  holdTime,
  disabled,
  onHoldComplete,
  buttonControls,
}: UseHoldGestureParams) {
  const progress = useMotionValue(0);
  const opacity = useMotionValue(0);
  const controlsRef = useRef<AnimationPlaybackControls | null>(null);
  const isCompletedRef = useRef(false);

  const cleanup = useCallback(() => {
    if (controlsRef.current) {
      controlsRef.current.stop();
      controlsRef.current = null;
    }
  }, []);

  const cancelHold = useCallback(() => {
    if (isCompletedRef.current) {
      isCompletedRef.current = false;
      return;
    }
    cleanup();

    const currentProgress = progress.get();
    if (currentProgress > 0 && currentProgress < 0.25) {
      triggerHaptic('medium');
      void buttonControls.start({
        x: [0, -6, 6, -6, 6, 0],
        scale: 1,
        transition: M3_SPRINGS.expressive.effects.default,
      });
    } else {
      void buttonControls.start({
        scale: 1,
        transition: M3_SPRINGS.press,
      });
    }

    void animate(progress, 0, M3_SPRINGS.holdReset);
    void animate(opacity, 0, M3_SPRINGS.expressive.effects.default);
  }, [cleanup, opacity, progress, buttonControls]);

  const startHold = useCallback(
    (e: React.PointerEvent) => {
      if (disabled || e.button !== 0) return;
      cleanup();
      isCompletedRef.current = false;

      if ('setPointerCapture' in e.currentTarget) {
        try {
          (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
        } catch {
          // ignore pointer capture error
        }
      }

      triggerHaptic('light');
      progress.set(0.04);
      opacity.set(1);
      void buttonControls.start({
        scale: 0.98,
        transition: M3_SPRINGS.press,
      });

      controlsRef.current = animate(progress, 1, {
        duration: holdTime / 1000,
        ease: M3_MOTION_EASINGS.tuples.emphasized,
        onComplete: () => {
          isCompletedRef.current = true;
          triggerHaptic('heavy');
          onHoldComplete();
          void buttonControls
            .start({
              scale: [1, 1.08, 1],
              transition: M3_SPRINGS.press,
            })
            .then(() => {
              progress.set(0);
              void animate(opacity, 0, M3_SPRINGS.expressive.effects.default);
            });
        },
      });
    },
    [disabled, cleanup, progress, opacity, buttonControls, holdTime, onHoldComplete],
  );

  useEffect(() => {
    return () => {
      cleanup();
    };
  }, [cleanup]);

  return { progress, opacity, startHold, cancelHold };
}

interface SvgContourOverlayProps {
  pathD: string;
  paletteColor: string;
  totalOffset: number;
  outerWidth: number;
  outerHeight: number;
  borderThickness: number;
  progress: MotionValue<number>;
  opacity: MotionValue<number>;
}

function SvgContourOverlay({
  pathD,
  paletteColor,
  totalOffset,
  outerWidth,
  outerHeight,
  borderThickness,
  progress,
  opacity,
}: SvgContourOverlayProps) {
  if (!pathD || outerWidth <= 0 || outerHeight <= 0) return null;

  return (
    <SvgBorderContainer
      color={paletteColor}
      offset={totalOffset}
      viewBox={`0 0 ${outerWidth} ${outerHeight}`}
    >
      <motion.path
        d={pathD}
        fill={SVG_FILL_NONE}
        stroke={paletteColor}
        strokeWidth={borderThickness}
        strokeLinecap="round"
        strokeLinejoin="round"
        // eslint-disable-next-line no-restricted-syntax -- Framer Motion requires style attribute for MotionValue bindings
        style={{
          pathLength: progress,
          opacity,
        }}
      />
    </SvgBorderContainer>
  );
}

interface ButtonGeometry {
  clipPath?: string | undefined;
  borderRadius?: string | number | undefined;
  aspectRatio?: string | undefined;
  minDimension?: number | undefined;
}

interface ButtonGeometryParams {
  isGeometric: boolean;
  isExpressive: boolean;
  clipId: string;
  iconDim: number;
  resolvedShape: { borderRadius: string; clipPath?: string };
  shape?: string | undefined;
}

function resolveButtonGeometry({
  isGeometric,
  isExpressive,
  clipId,
  iconDim,
  resolvedShape,
  shape,
}: ButtonGeometryParams): ButtonGeometry {
  if (isExpressive) {
    return {
      clipPath: `url(#${clipId})`,
      borderRadius: 0,
      aspectRatio: '1 / 1',
      minDimension: iconDim,
    };
  }
  if (shape === 'circle' || shape === 'circular') {
    return {
      clipPath: undefined,
      borderRadius: '50%',
      aspectRatio: '1 / 1',
      minDimension: iconDim,
    };
  }
  if (shape === 'square') {
    return {
      clipPath: undefined,
      borderRadius: '0px',
      aspectRatio: '1 / 1',
      minDimension: iconDim,
    };
  }
  return {
    clipPath: undefined,
    borderRadius: resolvedShape.borderRadius,
    aspectRatio: isGeometric ? '1 / 1' : undefined,
    minDimension: isGeometric ? iconDim : undefined,
  };
}

function isGeometricShape(shape?: string): boolean {
  if (typeof shape !== 'string' || shape.length === 0) return false;
  return shape !== 'rounded' && shape !== 'pill';
}

function useHoldButtonShape(shape?: ExpressiveShapeName | (string & {})) {
  const expressiveDef =
    typeof shape === 'string' && shape in EXPRESSIVE_SHAPE_CATALOG
      ? EXPRESSIVE_SHAPE_CATALOG[shape]
      : undefined;
  const resolvedShape = resolveShapeStyle(shape);
  const isGeometric = isGeometricShape(shape);
  const isExpressive =
    isGeometric && shape !== 'circle' && shape !== 'circular' && shape !== 'square';
  const pathData = expressiveDef?.pathData;
  return { expressiveDef, resolvedShape, isGeometric, isExpressive, pathData };
}

interface HoldButtonPathParams {
  isExpressive: boolean;
  shape?: string | undefined;
  pathData?: string | undefined;
  width: number;
  height: number;
  borderThickness: number;
  outlineGap: number;
  computedBorderRadius: number;
}

interface HoldButtonPathResult {
  totalOffset: number;
  outerWidth: number;
  outerHeight: number;
  pathD: string;
}

function resolveHoldButtonPath({
  isExpressive,
  shape,
  pathData,
  width,
  height,
  borderThickness,
  outlineGap,
  computedBorderRadius,
}: HoldButtonPathParams): HoldButtonPathResult {
  const totalOffset = outlineGap + borderThickness / 2;
  const outerWidth = width + totalOffset * 2;
  const outerHeight = height + totalOffset * 2;

  const pathBounds: RectBounds = {
    x: borderThickness / 2,
    y: borderThickness / 2,
    w: width + 2 * outlineGap,
    h: height + 2 * outlineGap,
  };

  let pathD = '';
  if (isExpressive && typeof pathData === 'string' && pathData.length > 0) {
    pathD = scaleNormalizedPath(pathData, pathBounds);
  } else if (shape === 'circle' || shape === 'circular') {
    pathD = getRoundedRectPath(pathBounds, pathBounds.w / 2);
  } else if (shape === 'square') {
    pathD = getRoundedRectPath(pathBounds, 0);
  } else if (shape === 'pill') {
    pathD = getRoundedRectPath(pathBounds, 9999);
  } else {
    pathD = getRoundedRectPath(
      pathBounds,
      computedBorderRadius > 0 ? computedBorderRadius + outlineGap : 0,
    );
  }

  return { totalOffset, outerWidth, outerHeight, pathD };
}

function resolveHoldButtonDimensions(
  isGeometric: boolean,
  iconDim: number,
  measured: { width: number; height: number },
) {
  const width = isGeometric ? iconDim : measured.width > 0 ? measured.width : iconDim;
  const height = isGeometric ? iconDim : measured.height > 0 ? measured.height : iconDim;
  return { width, height };
}

function resolveHoldWrapperSx(
  isGeometric: boolean,
  iconDim: number,
  wrapperSx?: SxProps<Theme>,
): SxProps<Theme> | undefined {
  if (!isGeometric) return wrapperSx;
  const geometricSx: SxProps<Theme> = {
    width: iconDim,
    height: iconDim,
    minWidth: iconDim,
    minHeight: iconDim,
    flexShrink: 0,
  };
  if (wrapperSx === undefined) return geometricSx;
  if (Array.isArray(wrapperSx)) {
    const combined: unknown[] = [geometricSx];
    for (const item of wrapperSx as unknown[]) {
      combined.push(item);
    }
    return combined as unknown as SxProps<Theme>;
  }
  return [geometricSx, wrapperSx] as unknown as SxProps<Theme>;
}

export const HoldButton = React.forwardRef<HTMLButtonElement, HoldButtonProps>(
  function HoldButtonComponent(
    {
      onHoldComplete,
      holdTime = 1000,
      borderThickness = M3_STROKES.heavy,
      outlineGap = M3_SPACINGS.micro,
      shape,
      children,
      color = 'primary',
      size,
      sx,
      wrapperSx,
      disabled = false,
      ...props
    },
    forwardedRef,
  ) {
    const theme = useTheme();
    const rawId = useId();
    const clipId = `hold-btn-clip-${rawId.replace(/:/g, '')}`;

    const internalRef = useRef<HTMLButtonElement | null>(null);
    useImperativeHandle(forwardedRef, () => internalRef.current as HTMLButtonElement);

    const { dimensions, computedBorderRadius } = useButtonMeasure(internalRef);
    const buttonControls = useAnimation();
    const { progress, opacity, startHold, cancelHold } = useHoldGesture({
      holdTime,
      disabled,
      onHoldComplete,
      buttonControls,
    });

    const paletteColor = resolvePaletteColor(theme, color);
    const iconDim = getIconButtonDimension(size);
    const { resolvedShape, isGeometric, isExpressive, pathData } = useHoldButtonShape(shape);

    const { width, height } = resolveHoldButtonDimensions(isGeometric, iconDim, dimensions);

    const { totalOffset, outerWidth, outerHeight, pathD } = resolveHoldButtonPath({
      isExpressive,
      shape,
      pathData,
      width,
      height,
      borderThickness,
      outlineGap,
      computedBorderRadius,
    });

    const geometry = resolveButtonGeometry({
      isGeometric,
      isExpressive,
      clipId,
      iconDim,
      resolvedShape,
      shape,
    });

    const combinedWrapperSx = resolveHoldWrapperSx(isGeometric, iconDim, wrapperSx);

    return (
      <HoldButtonWrapper animate={buttonControls} sx={combinedWrapperSx}>
        {isExpressive && typeof pathData === 'string' && pathData.length > 0 && (
          <HiddenDefsSvg aria-hidden="true">
            <defs>
              <clipPath id={clipId} clipPathUnits="objectBoundingBox">
                <path d={pathData} />
              </clipPath>
            </defs>
          </HiddenDefsSvg>
        )}
        <StyledHoldButton
          ref={internalRef}
          color={color}
          size={size}
          disabled={disabled}
          disableRipple={isGeometric}
          onPointerDown={startHold}
          onPointerUp={cancelHold}
          onPointerLeave={cancelHold}
          onPointerCancel={cancelHold}
          $clipPath={geometry.clipPath}
          $borderRadius={geometry.borderRadius}
          $aspectRatio={geometry.aspectRatio}
          $minDimension={geometry.minDimension}
          $isGeometric={isGeometric}
          sx={sx}
          {...props}
        >
          {children}
        </StyledHoldButton>

        <SvgContourOverlay
          pathD={pathD}
          paletteColor={paletteColor}
          totalOffset={totalOffset}
          outerWidth={outerWidth}
          outerHeight={outerHeight}
          borderThickness={borderThickness}
          progress={progress}
          opacity={opacity}
        />
      </HoldButtonWrapper>
    );
  },
);

HoldButton.displayName = 'HoldButton';
export default HoldButton;
