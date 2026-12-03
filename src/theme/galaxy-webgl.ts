import { galaxyFrameMath } from './galaxy-frame-math';
import {
  DEFAULT_GALAXY_PALETTE,
  GALAXY_SHADERS,
  GALAXY_UNIFORM_KEYS,
  galaxyShaders,
  type GalaxyCanvasHost,
  type GalaxyConfig,
  type GalaxyGlContext,
  type GalaxyPalette,
  type GalaxyVec3,
} from './galaxy-shaders';
import {
  webglProgram,
  type RgbVec3,
  type WebGlShaderContext,
} from './webgl-program';

export { webglProgram, type RgbVec3, type WebGlShaderContext };

export interface GalaxyPointerState {
  readonly x: number;
  readonly y: number;
  readonly active: number;
}

export interface GalaxyRendererOptions {
  readonly canvas: GalaxyCanvasHost;
  readonly config: GalaxyConfig;
  readonly palette?: GalaxyPalette;
}

export interface GalaxyRenderer {
  readonly render: (timeSec: number) => void;
  readonly resize: (width: number, height: number) => void;
  readonly setConfig: (config: GalaxyConfig) => void;
  readonly setPalette: (palette: GalaxyPalette) => void;
  readonly setPointer: (pointer: GalaxyPointerState) => void;
  readonly getPointer: () => GalaxyPointerState;
  readonly destroy: () => void;
}

type Loc = WebGLUniformLocation | null;
type GalaxyUniformLocs = (name: (typeof GALAXY_UNIFORM_KEYS)[number]) => Loc;

interface GalaxyGlBundle {
  readonly gl: GalaxyGlContext;
  readonly program: WebGLProgram;
  readonly locs: GalaxyUniformLocs;
}

interface GalaxyFrameModel {
  readonly cfg: GalaxyConfig;
  readonly pal: GalaxyPalette;
  readonly ptr: GalaxyPointerState;
  readonly pw: number;
  readonly ph: number;
  readonly aspect: number;
}

const TRI_VERTS = new Float32Array([-1, -1, 3, -1, -1, 3]);
const TAU = Math.PI * 2;

const buildProgram = (gl: GalaxyGlContext): WebGLProgram | null =>
  webglProgram.createProgram(
    gl,
    GALAXY_SHADERS.vertex,
    GALAXY_SHADERS.fragment
  );

const openGlContext = (c: GalaxyCanvasHost): GalaxyGlContext | null =>
  c.getContext
    ? c.getContext('webgl', {
        alpha: true,
        premultipliedAlpha: true,
        depth: false,
        stencil: false,
        antialias: false,
        powerPreference: 'low-power',
      })
    : null;

function bindStaticQuad(gl: GalaxyGlContext, program: WebGLProgram): void {
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, TRI_VERTS, gl.STATIC_DRAW);
  gl.useProgram(program);
  const posLoc = gl.getAttribLocation(program, 'position');
  if (posLoc < 0) return;
  gl.enableVertexAttribArray(posLoc);
  gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);
}

function acquireBundle(canvas: GalaxyCanvasHost): GalaxyGlBundle | null {
  const gl = openGlContext(canvas);
  if (!gl) return null;
  const program = buildProgram(gl);
  if (!program) return null;
  bindStaticQuad(gl, program);
  const locs = webglProgram.cacheUniforms(gl, program, GALAXY_UNIFORM_KEYS);
  return { gl, program, locs };
}

function writeCanvasDims(
  canvas: GalaxyCanvasHost,
  pw: number,
  ph: number
): void {
  if (!canvas.setAttribute) return;
  canvas.setAttribute('width', String(pw));
  canvas.setAttribute('height', String(ph));
}

const setVec3 = (gl: GalaxyGlContext, loc: Loc, v: GalaxyVec3): void =>
  gl.uniform3f(loc, v[0], v[1], v[2]);
function syncPaletteUniforms(b: GalaxyGlBundle, m: GalaxyFrameModel): void {
  const { gl, locs } = b;
  const bake = (v: GalaxyVec3) =>
    galaxyFrameMath.bakeStarColor(v, m.pal, m.cfg);
  setVec3(gl, locs('uBgColor'), m.pal.bg);
  setVec3(gl, locs('uSurfaceColor'), m.pal.surface);
  setVec3(gl, locs('uStarRed'), bake(m.pal.starRed));
  setVec3(gl, locs('uStarYellow'), bake(m.pal.starYellow));
  setVec3(gl, locs('uStarBlue'), bake(m.pal.starBlue));
  setVec3(gl, locs('uStarWhite'), m.pal.starWhite);
}

function syncStaticUniforms(b: GalaxyGlBundle, m: GalaxyFrameModel): void {
  const { gl, locs } = b;
  const c = m.cfg;
  const sector = TAU / Math.max(1, Math.floor(c.spikeCount + 0.5));
  gl.viewport(0, 0, m.pw, m.ph);
  gl.uniform4f(
    locs('uSpCfg'),
    Math.cos(c.spikeAngleRad),
    Math.sin(c.spikeAngleRad),
    sector,
    0.5 * sector
  );
  gl.uniform2f(locs('uFocalScale'), m.aspect, 1);
  gl.uniform2f(locs('uFocalOff'), c.focalX * m.aspect, c.focalY);
  syncPaletteUniforms(b, m);
}

function uploadLayerUniforms(
  b: GalaxyGlBundle,
  c: GalaxyConfig,
  ss: number
): void {
  const { scales, fades } = galaxyFrameMath.computeLayers(c, ss);
  b.gl.uniform4f(b.locs('uLayerScale'), scales[0], scales[1], scales[2], 0);
  b.gl.uniform4f(b.locs('uLayerFade'), fades[0], fades[1], fades[2], 0);
}
function uploadFrameUniforms(
  b: GalaxyGlBundle,
  m: GalaxyFrameModel,
  t: number
): void {
  const { gl, locs } = b;
  const c = m.cfg;
  const ss = t * c.starSpeed * 0.1;
  const rep = galaxyFrameMath.resolveRepulsion(c, m.ptr, m.aspect);
  const rot = galaxyFrameMath.computeRotMatrix(c, t);
  const light = galaxyFrameMath.isLightBg(m.pal.bg);
  const trans = c.transparent ? 1 : 0;
  gl.uniform4f(
    locs('uFrameA'),
    t * c.speed,
    ss,
    0.048 * c.glowIntensity,
    c.twinkleIntensity
  );
  gl.uniform4f(locs('uFrameB'), rep.repK, light, trans, c.spikeCount);
  gl.uniform4f(locs('uRot'), rot.m00, rot.m01, rot.m10, rot.m11);
  uploadLayerUniforms(b, c, ss);
  gl.uniform2f(locs('uRepCenter'), rep.cx, rep.cy);
  gl.uniform2f(locs('uPanOff'), rep.px, rep.py);
}

function renderGalaxyPass(
  b: GalaxyGlBundle,
  m: GalaxyFrameModel,
  t: number
): void {
  if (m.cfg.transparent) {
    b.gl.clearColor(0, 0, 0, 0);
    b.gl.clear(b.gl.COLOR_BUFFER_BIT);
  }
  uploadFrameUniforms(b, m, t);
  b.gl.drawArrays(b.gl.TRIANGLES, 0, 3);
}

function computeResizedModel(
  canvas: GalaxyCanvasHost,
  cur: GalaxyFrameModel,
  dims: readonly [number, number]
): GalaxyFrameModel {
  if (dims[0] <= 0 || dims[1] <= 0) return cur;
  const next = galaxyShaders.measureGalaxyCanvas(canvas, dims);
  writeCanvasDims(canvas, next.pw, next.ph);
  return { ...cur, pw: next.pw, ph: next.ph, aspect: next.aspect };
}

function bindRendererState(
  bundle: GalaxyGlBundle,
  canvas: GalaxyCanvasHost,
  initial: GalaxyFrameModel
): GalaxyRenderer {
  const box = new Set<GalaxyFrameModel>([initial]);
  const read = (): GalaxyFrameModel => [...box][0];
  const write = (next: GalaxyFrameModel): void =>
    void (box.clear(), box.add(next));
  const syncWrite = (next: GalaxyFrameModel): void => (
    write(next),
    syncStaticUniforms(bundle, next)
  );
  syncStaticUniforms(bundle, initial);
  return {
    render: (timeSec) => renderGalaxyPass(bundle, read(), timeSec),
    resize: (w, h) => syncWrite(computeResizedModel(canvas, read(), [w, h])),
    setConfig: (cfg) => syncWrite({ ...read(), cfg }),
    setPalette: (pal) => syncWrite({ ...read(), pal }),
    setPointer: (ptr) => write({ ...read(), ptr }),
    getPointer: () => read().ptr,
    destroy: () =>
      void bundle.gl.getExtension('WEBGL_lose_context')?.loseContext(),
  };
}

function createGalaxyRenderer(
  opts: GalaxyRendererOptions
): GalaxyRenderer | null {
  const bundle = acquireBundle(opts.canvas);
  if (!bundle) return null;
  const dims = galaxyShaders.measureGalaxyCanvas(opts.canvas);
  writeCanvasDims(opts.canvas, dims.pw, dims.ph);
  return bindRendererState(bundle, opts.canvas, {
    cfg: opts.config,
    pal: opts.palette ?? DEFAULT_GALAXY_PALETTE,
    ptr: { x: 0.5, y: 0.5, active: 0 },
    pw: dims.pw,
    ph: dims.ph,
    aspect: dims.aspect,
  });
}

export const galaxyWebgl = { createGalaxyRenderer } as const;
