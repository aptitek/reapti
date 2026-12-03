export interface CanvasMetrics {
  readonly cssWidth: number;
  readonly cssHeight: number;
  readonly dpr: number;
  readonly pixelWidth: number;
  readonly pixelHeight: number;
}

export interface GlAttribSpec {
  readonly name: string;
  readonly size: number;
  readonly stride?: number;
  readonly offset?: number;
}

function isPositiveFinite(value: number): boolean {
  return Number.isFinite(value) && value > 0;
}

function clampDpr(raw: number, maxDpr: number): number {
  return isPositiveFinite(raw) ? Math.min(raw, maxDpr) : 1;
}

function readDpr(maxDpr = 2): number {
  if (typeof window === 'undefined') return 1;
  return clampDpr(window.devicePixelRatio, maxDpr);
}

function measureCanvas(
  canvas: Pick<HTMLCanvasElement, 'getBoundingClientRect'>,
  maxDpr = 2
): CanvasMetrics {
  const rect = canvas.getBoundingClientRect();
  const dpr = readDpr(maxDpr);
  const cssWidth = Math.max(1, Math.round(rect.width));
  const cssHeight = Math.max(1, Math.round(rect.height));
  return {
    cssWidth,
    cssHeight,
    dpr,
    pixelWidth: Math.max(1, Math.round(cssWidth * dpr)),
    pixelHeight: Math.max(1, Math.round(cssHeight * dpr)),
  };
}

function syncCanvasAttrs(
  canvas: Pick<HTMLCanvasElement, 'setAttribute'>,
  width: number,
  height: number
): void {
  canvas.setAttribute('width', String(width));
  canvas.setAttribute('height', String(height));
}

function openWebGlContext(
  canvas: Pick<HTMLCanvasElement, 'getContext'>,
  attrs: WebGLContextAttributes = { alpha: true, antialias: true }
): WebGLRenderingContext | null {
  const ctx = canvas.getContext('webgl', attrs);
  return ctx ?? null;
}

function uploadStaticFloatBuffer(
  gl: WebGLRenderingContext,
  data: Float32Array
): WebGLBuffer | null {
  const buffer = gl.createBuffer();
  if (!buffer) return null;
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  return buffer;
}

function resolveAttribLayout(spec: GlAttribSpec): {
  readonly stride: number;
  readonly offset: number;
} {
  return { stride: spec.stride ?? 0, offset: spec.offset ?? 0 };
}

function bindFloatAttrib(
  gl: WebGLRenderingContext,
  program: WebGLProgram,
  spec: GlAttribSpec
): boolean {
  const loc = gl.getAttribLocation(program, spec.name);
  if (loc < 0) return false;
  const layout = resolveAttribLayout(spec);
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(
    loc,
    spec.size,
    gl.FLOAT,
    false,
    layout.stride,
    layout.offset
  );
  return true;
}

function loseWebGlContext(gl: WebGLRenderingContext | null): void {
  if (!gl) return;
  const ext = gl.getExtension('WEBGL_lose_context');
  ext?.loseContext();
}

function fillPath(ctx: CanvasRenderingContext2D): void {
  const fn: unknown = Reflect.get(ctx, 'fill');
  if (typeof fn === 'function') Reflect.apply(fn, ctx, []);
}

export const canvasGraphics = {
  readDpr,
  measureCanvas,
  syncCanvasAttrs,
  openWebGlContext,
  uploadStaticFloatBuffer,
  bindFloatAttrib,
  loseWebGlContext,
  fillPath,
} as const;
