import {
  MESH_HALF_DIR,
  MESH_LIGHT_DIR,
  MESH_UNIFORM_KEYS,
  PAPER_FOLD_SHADERS,
  computeMeshMatrices,
  createInitialMeshState,
  createPaperFoldPlaneGeometry,
  DEFAULT_MESH_PALETTE,
  measureMeshCanvas,
  nextResizedMeshState,
  type MeshCanvasHost,
  type MeshGlContext,
  type MeshRenderState,
  type MeshThemePalette,
} from './paper-fold-shaders';
import { webglProgram, type RgbVec3 } from './webgl-program';

export {
  PAPER_FOLD_SHADERS,
  computeMeshMatrices,
  createPaperFoldPlaneGeometry,
  DEFAULT_MESH_PALETTE,
  measureMeshCanvas,
};

export type MeshRendererOptions = {
  readonly canvas: MeshCanvasHost;
  readonly folds?: number;
  readonly depth?: number;
  readonly radius?: number;
  readonly segments?: number;
  readonly initialProgress?: number;
  readonly palette?: MeshThemePalette;
};

export type MeshRendererInstance = {
  readonly setFoldProgress: (progress: number) => void;
  readonly getFoldProgress: () => number;
  readonly setPalette: (palette: MeshThemePalette) => void;
  readonly setTextureSource: (source: TexImageSource) => void;
  readonly resize: (width: number, height: number) => void;
  readonly render: () => void;
  readonly destroy: () => void;
};

type GlBuf = WebGLBuffer | null;
type Loc = WebGLUniformLocation | null;
type MeshUniformLocs = (name: (typeof MESH_UNIFORM_KEYS)[number]) => Loc;
type MeshAttribSpec = {
  readonly name: string;
  readonly buf: GlBuf;
  readonly size: number;
};
type GlResources = {
  readonly gl: MeshGlContext;
  readonly program: WebGLProgram;
  readonly locs: MeshUniformLocs;
  readonly texture: WebGLTexture | null;
  readonly indexCount: number;
};

const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));
function uploadBuffer(
  gl: MeshGlContext,
  target: number,
  data: Float32Array | Uint16Array
): GlBuf {
  const buf = gl.createBuffer();
  gl.bindBuffer(target, buf);
  gl.bufferData(target, data, gl.STATIC_DRAW);
  return buf;
}
function bindStaticAttrib(
  gl: MeshGlContext,
  program: WebGLProgram,
  spec: MeshAttribSpec
): void {
  const loc = gl.getAttribLocation(program, spec.name);
  if (loc < 0) return;
  gl.bindBuffer(gl.ARRAY_BUFFER, spec.buf);
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, spec.size, gl.FLOAT, false, 0, 0);
}

const GL_OPTS: WebGLContextAttributes = {
  alpha: true,
  antialias: false,
  stencil: false,
  powerPreference: 'low-power',
};
const getGl = (c: MeshCanvasHost): MeshGlContext | null =>
  c.getContext ? c.getContext('webgl', GL_OPTS) : null;

const setVec3 = (gl: MeshGlContext, loc: Loc, v: RgbVec3): void =>
  gl.uniform3f(loc, v[0], v[1], v[2]);

function initStaticPipeline(
  gl: MeshGlContext,
  program: WebGLProgram,
  bind: {
    readonly locs: MeshUniformLocs;
    readonly texture: WebGLTexture | null;
  }
): void {
  gl.clearColor(0, 0, 0, 0);
  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  gl.disable(gl.CULL_FACE);
  gl.useProgram(program);
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, bind.texture);
  setVec3(gl, bind.locs('uLightDir'), MESH_LIGHT_DIR);
  setVec3(gl, bind.locs('uHalfDir'), MESH_HALF_DIR);
  gl.uniform1i(bind.locs('uTexture'), 0);
}

function setupGlResources(
  canvas: MeshCanvasHost,
  segments?: number
): GlResources | null {
  const gl = getGl(canvas);
  if (!gl) return null;
  const program = webglProgram.createProgram(
    gl,
    PAPER_FOLD_SHADERS.vertex,
    PAPER_FOLD_SHADERS.fragment
  );
  if (!program) return null;
  const g = createPaperFoldPlaneGeometry(segments);
  const posBuf = uploadBuffer(gl, gl.ARRAY_BUFFER, g.positions);
  const uvBuf = uploadBuffer(gl, gl.ARRAY_BUFFER, g.uvs);
  const idxBuf = uploadBuffer(gl, gl.ELEMENT_ARRAY_BUFFER, g.indices);
  const texture = gl.createTexture();
  const locs = webglProgram.cacheUniforms(gl, program, MESH_UNIFORM_KEYS);
  initStaticPipeline(gl, program, { locs, texture });
  bindStaticAttrib(gl, program, { name: 'position', buf: posBuf, size: 3 });
  bindStaticAttrib(gl, program, { name: 'uv', buf: uvBuf, size: 2 });
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idxBuf);
  return { gl, program, locs, texture, indexCount: g.indexCount };
}

function syncGeometryUniforms(res: GlResources, st: MeshRenderState): void {
  const { gl, locs } = res;
  const mats = computeMeshMatrices(st.aspect);
  gl.viewport(0, 0, st.pw, st.ph);
  gl.uniformMatrix4fv(locs('projectionMatrix'), false, mats.projection);
  gl.uniformMatrix4fv(locs('modelViewMatrix'), false, mats.modelView);
  gl.uniform1f(locs('uFolds'), st.folds);
  gl.uniform1f(locs('uDepth'), st.depth);
  gl.uniform1f(locs('uRadius'), st.radius);
  gl.uniform1f(locs('uUnfoldedAspect'), st.unfoldedAspect);
  gl.uniform1f(locs('uHasTexture'), st.hasTexture);
}

function syncPaletteUniforms(res: GlResources, pal: MeshThemePalette): void {
  const { gl, locs } = res;
  setVec3(gl, locs('uLandColor'), pal.land);
  setVec3(gl, locs('uAccentColor'), pal.accent);
  setVec3(gl, locs('uCardColor'), pal.card);
  setVec3(gl, locs('uBorderColor'), pal.border);
}

function drawMeshFrame(res: GlResources, st: MeshRenderState): void {
  const { gl, locs } = res;
  const xSpan = st.aspect * (1 + (0.46 - 1) * st.progress);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  gl.uniform1f(locs('uFoldProgress'), st.progress);
  gl.uniform1f(locs('uXSpan'), xSpan);
  gl.drawElements(gl.TRIANGLES, res.indexCount, gl.UNSIGNED_SHORT, 0);
}

function uploadMeshTexture(res: GlResources, source: TexImageSource): void {
  const { gl, texture, locs } = res;
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.uniform1f(locs('uHasTexture'), 1);
}

type StateSlot = {
  readonly st: MeshRenderState;
  readonly pal: MeshThemePalette;
};

function makeStateBox(init: StateSlot) {
  const slot = new Set<StateSlot>([init]);
  const cur = (): StateSlot => [...slot][0];
  const save = (next: StateSlot): void => void (slot.clear(), slot.add(next));
  const put = (st: MeshRenderState): void => save({ ...cur(), st });
  return { cur, save, put };
}

const loseGl = (res: GlResources): void =>
  void res.gl.getExtension('WEBGL_lose_context')?.loseContext();

const applyMeshResize =
  (
    res: GlResources,
    canvas: MeshCanvasHost,
    box: ReturnType<typeof makeStateBox>
  ) =>
  (w: number, h: number): void => {
    const next = nextResizedMeshState(canvas, box.cur().st, [w, h]);
    box.put(next);
    syncGeometryUniforms(res, next);
  };

function buildInstance(
  res: GlResources,
  canvas: MeshCanvasHost,
  init: StateSlot
): MeshRendererInstance {
  const box = makeStateBox(init);
  syncGeometryUniforms(res, init.st);
  syncPaletteUniforms(res, init.pal);
  return {
    setFoldProgress: (p) => box.put({ ...box.cur().st, progress: clamp01(p) }),
    getFoldProgress: () => box.cur().st.progress,
    setPalette: (pal) => (
      box.save({ ...box.cur(), pal }),
      syncPaletteUniforms(res, pal)
    ),
    setTextureSource: (s) => (
      uploadMeshTexture(res, s),
      box.put({ ...box.cur().st, hasTexture: 1 })
    ),
    resize: applyMeshResize(res, canvas, box),
    render: () => drawMeshFrame(res, box.cur().st),
    destroy: () => loseGl(res),
  };
}

export function createPaperFoldMeshRenderer(
  opts: MeshRendererOptions
): MeshRendererInstance | null {
  const res = setupGlResources(opts.canvas, opts.segments);
  if (!res) return null;
  return buildInstance(res, opts.canvas, {
    st: createInitialMeshState(opts),
    pal: opts.palette ?? DEFAULT_MESH_PALETTE,
  });
}
