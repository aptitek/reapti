import type { ShapeName } from '@m3e/react/shape';

type GaugeShape = ShapeName;
type GaugeSize = 'sm' | 'md' | 'lg' | 'xl';
type GaugeTone =
  'primary' | 'secondary' | 'tertiary' | 'error' | 'warning' | 'info';

interface GaugeBaseProps {
  readonly value: number;
  readonly min?: number;
  readonly max?: number;
  readonly label?: string;
  readonly valueText?: string;
  readonly tone?: GaugeTone;
  readonly size?: GaugeSize;
  readonly animated?: boolean;
  readonly ariaLabel?: string;
  readonly locale?: string;
  readonly className?: string;
  readonly testId?: string;
}

export interface WaveGaugeProps extends GaugeBaseProps {
  readonly shape?: GaugeShape;
  readonly morphOnLoad?: boolean;
  readonly icon?: string;
  readonly waves?: number;
  readonly amplitude?: number;
  readonly badgeText?: string;
  readonly badgeAlert?: boolean;
}

export interface ArcGaugeProps extends GaugeBaseProps {
  readonly startAngle?: number;
  readonly sweepAngle?: number;
  readonly strokeWidth?: number;
  readonly wavy?: boolean;
  readonly waveFrequency?: number;
  readonly showEndDot?: boolean;
  readonly icon?: string;
  readonly subtitle?: string;
}

export interface TankGaugeProps extends GaugeBaseProps {
  readonly icon?: string;
  readonly subtitle?: string;
  readonly orientation?: 'vertical' | 'horizontal';
  readonly wavy?: boolean;
  readonly activeIcon?: string;
  readonly active?: boolean;
}

export interface LinearGaugeProps extends GaugeBaseProps {
  readonly wavy?: boolean;
  readonly waveFrequency?: number;
  readonly showEndDot?: boolean;
  readonly showValue?: boolean;
}

interface ArcGeometry {
  readonly activePath: string;
  readonly trackPath: string;
  readonly hasTrack: boolean;
  readonly dotX: number;
  readonly dotY: number;
  readonly hasDot: boolean;
}

interface ArcCalcInput {
  readonly ratio: number;
  readonly startAngle: number;
  readonly sweepAngle: number;
  readonly strokeWidth: number;
  readonly wavy: boolean;
  readonly waveFrequency: number;
}

interface FillStyleHost {
  readonly style: { setProperty(name: string, value: string): void };
}

const DEG_TO_RAD = Math.PI / 180;
const round2 = (n: number): number => Math.round(n * 100) / 100;

function isValidRange(value: number, min: number, max: number): boolean {
  return Number.isFinite(value) && max > min;
}

function clampRatio(value: number, min: number, max: number): number {
  const valid = isValidRange(value, min, max);
  return valid ? Math.min(1, Math.max(0, (value - min) / (max - min))) : 0;
}

function formatPercent(ratio: number, decimals = 0): string {
  const pct = clampRatio(ratio, 0, 1) * 100;
  return `${decimals > 0 ? pct.toFixed(decimals) : Math.round(pct)}%`;
}

function resolveLoadShape(ratio: number): GaugeShape {
  if (ratio >= 0.8) return 'soft-burst';
  return ratio >= 0.4 ? 'sunny' : '4-sided-cookie';
}

function resolveMorphShape(
  ratio: number,
  fallback: GaugeShape,
  morphOnLoad = false
): GaugeShape {
  return morphOnLoad ? resolveLoadShape(ratio) : fallback;
}

function buildWaveSegment(i: number, wl: number, amp: number): string {
  const x = i * wl;
  const q1 = round2(x + wl * 0.25);
  const mid = round2(x + wl * 0.5);
  const q3 = round2(x + wl * 0.75);
  const end = round2(x + wl);
  return `Q ${q1},0 ${mid},${round2(amp)} Q ${q3},${round2(amp * 2)} ${end},${round2(amp)}`;
}

function buildWavePath(waves = 2, amplitude = 6): string {
  const count = Math.max(1, Math.round(waves)) * 2;
  const wl = 200 / count;
  const amp = Math.max(1, amplitude);
  const segs = Array.from({ length: count }, (_, i) =>
    buildWaveSegment(i, wl, amp)
  ).join(' ');
  return `M 0,${round2(amp)} ${segs} L 200,120 L 0,120 Z`;
}

function polarPoint(r: number, deg: number) {
  const rad = deg * DEG_TO_RAD;
  return {
    x: round2(50 + r * Math.cos(rad)),
    y: round2(50 + r * Math.sin(rad)),
  };
}

function buildSmoothArc(r: number, startDeg: number, sweepDeg: number): string {
  const safeSweep = Math.min(359.9, Math.max(0.5, sweepDeg));
  const start = polarPoint(r, startDeg);
  const end = polarPoint(r, startDeg + safeSweep);
  const large = safeSweep > 180 ? 1 : 0;
  return `M ${start.x} ${start.y} A ${round2(r)} ${round2(r)} 0 ${large} 1 ${end.x} ${end.y}`;
}

function buildWavyArc(
  r: number,
  sweepDeg: number,
  input: ArcCalcInput
): string {
  const steps = Math.max(24, Math.round((sweepDeg / 360) * 72));
  const amp = Math.max(1.2, r * 0.055);
  return Array.from({ length: steps + 1 }, (_, i) => {
    const t = i / steps;
    const deg = input.startAngle + t * sweepDeg;
    const wobble =
      Math.sin(t * sweepDeg * DEG_TO_RAD * input.waveFrequency) * amp;
    const pt = polarPoint(r + wobble, deg);
    return `${i === 0 ? 'M' : 'L'} ${pt.x} ${pt.y}`;
  }).join(' ');
}

function resolveFullCircleOffset(sweepAngle: number, gapDeg: number) {
  const full = sweepAngle >= 360;
  return { gapMult: full ? 2 : 1, dotGap: full ? gapDeg : 0 };
}

function resolveArcTrack(r: number, input: ArcCalcInput, activeSweep: number) {
  const gapDeg = Math.min(24, ((input.strokeWidth + 4) / r) * (180 / Math.PI));
  const { gapMult, dotGap } = resolveFullCircleOffset(input.sweepAngle, gapDeg);
  const trackStart = input.startAngle + activeSweep + gapDeg;
  const trackSweep = input.sweepAngle - activeSweep - gapDeg * gapMult;
  const dot = polarPoint(r, input.startAngle + input.sweepAngle - dotGap);
  const hasTrack = trackSweep > 1;
  return {
    trackPath: hasTrack ? buildSmoothArc(r, trackStart, trackSweep) : '',
    hasTrack,
    dotX: dot.x,
    dotY: dot.y,
    hasDot: hasTrack,
  };
}

function resolveArcGeometry(input: ArcCalcInput): ArcGeometry {
  const r = Math.max(16, 46 - input.strokeWidth);
  const clamped = Math.max(0.01, Math.min(1, input.ratio));
  const activeSweep = clamped * input.sweepAngle;
  const activePath = input.wavy
    ? buildWavyArc(r, activeSweep, input)
    : buildSmoothArc(r, input.startAngle, activeSweep);
  return {
    activePath,
    ...resolveArcTrack(r, input, activeSweep),
  };
}

function buildWavyLinePath(
  width: number,
  amplitude = 2.6,
  frequency = 6
): string {
  const safeW = Math.max(4, width);
  const steps = Math.max(16, Math.round(safeW / 3));
  const cycles = Math.max(1, frequency);
  return Array.from({ length: steps + 1 }, (_, i) => {
    const t = i / steps;
    const x = round2(t * safeW);
    const y = round2(8 + Math.sin(t * Math.PI * 2 * cycles) * amplitude);
    return `${i === 0 ? 'M' : 'L'} ${x} ${y}`;
  }).join(' ');
}

function syncFillRatio(el: FillStyleHost | null, ratio: number): void {
  if (!el) return;
  const pct = round2(clampRatio(ratio, 0, 1) * 100);
  el.style.setProperty('--gauge-pct', `${pct}%`);
  el.style.setProperty('--gauge-rem', `${round2(100 - pct)}%`);
}

const resolveBounds = (props: GaugeBaseProps) => ({
  min: props.min ?? 0,
  max: props.max ?? 100,
});

const resolveMeterLabel = (props: GaugeBaseProps, fallback: string): string =>
  props.ariaLabel ?? props.label ?? fallback;

const joinGaugeClass = (base: string, extra?: string): string =>
  extra ? `${base} ${extra}` : base;

function resolveMeter(
  props: GaugeBaseProps,
  fallbackLabel: string,
  baseClass: string
) {
  const { min, max } = resolveBounds(props);
  const ratio = clampRatio(props.value, min, max);
  const now = Math.round(ratio * (max - min) + min);
  const displayText = props.valueText ?? formatPercent(ratio);
  return {
    min,
    max,
    ratio,
    now,
    displayText,
    ariaLabel: resolveMeterLabel(props, fallbackLabel),
    rootClass: joinGaugeClass(baseClass, props.className),
  };
}

export const gaugeMath = {
  clampRatio,
  formatPercent,
  resolveMorphShape,
  buildWavePath,
  resolveArcGeometry,
  buildWavyLinePath,
  syncFillRatio,
  resolveMeter,
};
