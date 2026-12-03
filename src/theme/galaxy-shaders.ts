import type { ReactNode } from 'react';
import { solarizedPalette } from '../tokens/md3';
import type { MeshCanvasHost } from './paper-fold-shaders';
import { webglProgram, type RgbVec3 } from './webgl-program';

export type GalaxyGlContext = WebGLRenderingContext;
export type GalaxyVec3 = RgbVec3;
export type GalaxyCanvasHost = Omit<MeshCanvasHost, 'getAttribute'>;
export type GalaxyForceMode = 'repel' | 'attract';

export interface GalaxyProps {
  readonly id?: string;
  readonly focal?: readonly [number, number];
  readonly rotation?: readonly [number, number];
  readonly starSpeed?: number;
  readonly density?: number;
  readonly hueShift?: number;
  readonly disableAnimation?: boolean;
  readonly speed?: number;
  readonly mouseInteraction?: boolean;
  readonly glowIntensity?: number;
  readonly saturation?: number;
  readonly mouseRepulsion?: boolean;
  readonly repulsionMode?: GalaxyForceMode;
  readonly repulsionStrength?: number;
  readonly twinkleIntensity?: number;
  readonly rotationSpeed?: number;
  readonly autoCenterRepulsion?: number;
  readonly transparent?: boolean;
  readonly spikeCount?: number;
  readonly spikeAngle?: number;
  readonly forceFallback?: boolean;
  readonly ariaLabel?: string;
  readonly locale?: string;
  readonly className?: string;
  readonly dataTestId?: string;
  readonly children?: ReactNode;
}

type GalaxyMotionFlags = {
  readonly mouseInteraction: boolean;
  readonly mouseRepulsion: boolean;
};

type GalaxyDisplayFlags = {
  readonly disableAnimation: boolean;
  readonly transparent: boolean;
};

export type GalaxyConfig = GalaxyMotionFlags &
  GalaxyDisplayFlags & {
    readonly focalX: number;
    readonly focalY: number;
    readonly rotX: number;
    readonly rotY: number;
    readonly starSpeed: number;
    readonly density: number;
    readonly hueShift: number;
    readonly speed: number;
    readonly glowIntensity: number;
    readonly saturation: number;
    readonly repulsionMode: GalaxyForceMode;
    readonly repulsionStrength: number;
    readonly twinkleIntensity: number;
    readonly rotationSpeed: number;
    readonly autoCenterRepulsion: number;
    readonly spikeCount: number;
    readonly spikeAngleRad: number;
  };

export interface GalaxyPalette {
  readonly bg: GalaxyVec3;
  readonly surface: GalaxyVec3;
  readonly starRed: GalaxyVec3;
  readonly starYellow: GalaxyVec3;
  readonly starBlue: GalaxyVec3;
  readonly starWhite: GalaxyVec3;
}

const { parseHexRgb: parseUncheckedHex, resolveColorVar } = webglProgram;

export const DEFAULT_GALAXY_PALETTE: GalaxyPalette = {
  bg: parseUncheckedHex(solarizedPalette.base03),
  surface: parseUncheckedHex(solarizedPalette.base02),
  starRed: parseUncheckedHex(solarizedPalette.red),
  starYellow: parseUncheckedHex(solarizedPalette.yellow),
  starBlue: parseUncheckedHex(solarizedPalette.blue),
  starWhite: parseUncheckedHex(solarizedPalette.base3),
} as const;

const pickToken = resolveColorVar;

const resolveGalaxyPalette = (
  readVar?: (token: string) => string
): GalaxyPalette => ({
  bg: pickToken(readVar, '--theme-background', DEFAULT_GALAXY_PALETTE.bg),
  surface: pickToken(
    readVar,
    '--theme-surface',
    DEFAULT_GALAXY_PALETTE.surface
  ),
  starRed: pickToken(readVar, '--colors-red', DEFAULT_GALAXY_PALETTE.starRed),
  starYellow: pickToken(
    readVar,
    '--colors-yellow',
    DEFAULT_GALAXY_PALETTE.starYellow
  ),
  starBlue: pickToken(
    readVar,
    '--colors-blue',
    DEFAULT_GALAXY_PALETTE.starBlue
  ),
  starWhite: pickToken(
    readVar,
    '--colors-base3',
    DEFAULT_GALAXY_PALETTE.starWhite
  ),
});

const degToRad = (deg: number): number => (deg * Math.PI) / 180;
const num = (v: number | undefined, fb: number): number => v ?? fb;
const flagOn = (v: boolean | undefined): boolean => v ?? true;
const pairAt = (
  pair: readonly [number, number] | undefined,
  idx: 0 | 1,
  fb: number
): number => (pair ? pair[idx] : fb);

const forceMode = (v?: GalaxyForceMode): GalaxyForceMode =>
  v === 'attract' ? 'attract' : 'repel';

function resolveGalaxyConfig(p: GalaxyProps): GalaxyConfig {
  return {
    focalX: pairAt(p.focal, 0, 0.5),
    focalY: pairAt(p.focal, 1, 0.5),
    rotX: pairAt(p.rotation, 0, 1),
    rotY: pairAt(p.rotation, 1, 0),
    starSpeed: num(p.starSpeed, 0.5),
    density: Math.max(0.1, num(p.density, 1)),
    hueShift: num(p.hueShift, 0),
    disableAnimation: Boolean(p.disableAnimation),
    speed: num(p.speed, 1),
    mouseInteraction: flagOn(p.mouseInteraction),
    glowIntensity: Math.max(0, num(p.glowIntensity, 0.35)),
    saturation: Math.max(0, num(p.saturation, 1)),
    mouseRepulsion: flagOn(p.mouseRepulsion),
    repulsionMode: forceMode(p.repulsionMode),
    repulsionStrength: Math.max(0, num(p.repulsionStrength, 2)),
    twinkleIntensity: Math.max(0, num(p.twinkleIntensity, 0.3)),
    rotationSpeed: num(p.rotationSpeed, 0.1),
    autoCenterRepulsion: Math.max(0, num(p.autoCenterRepulsion, 0)),
    transparent: Boolean(p.transparent),
    spikeCount: Math.max(0, Math.round(num(p.spikeCount, 4))),
    spikeAngleRad: degToRad(num(p.spikeAngle, 0)),
  };
}

const isGalaxyWebGLSupported = webglProgram.isWebGLSupported;

const getDeviceScale = (): number =>
  typeof globalThis.window === 'undefined'
    ? 0.6
    : Math.min(globalThis.window.devicePixelRatio || 1, 1) * 0.6;

const resolveAxis = (
  override: number | undefined,
  client: number | undefined,
  fb: number
): number => override ?? (client || fb);

function measureGalaxyCanvas(
  canvas: GalaxyCanvasHost,
  size?: readonly [number, number]
) {
  const w = resolveAxis(size?.[0], canvas.clientWidth, 640);
  const h = resolveAxis(size?.[1], canvas.clientHeight, 360);
  const dpr = getDeviceScale();
  return {
    pw: Math.max(1, Math.round(w * dpr)),
    ph: Math.max(1, Math.round(h * dpr)),
    aspect: w / Math.max(1, h),
  };
}

export const GALAXY_SHADERS = {
  vertex: `precision mediump float;attribute vec2 position;varying vec2 vUv;void main(){vUv=position*0.5+0.5;gl_Position=vec4(position,0.0,1.0);}`,
  fragment: [
    'precision mediump float;',
    'uniform vec4 uFrameA,uFrameB,uSpCfg,uRot,uLayerScale,uLayerFade;',
    'uniform vec3 uBgColor,uSurfaceColor,uStarRed,uStarYellow,uStarBlue,uStarWhite;',
    'uniform vec2 uFocalScale,uFocalOff,uRepCenter,uPanOff;',
    'varying vec2 vUv;',
    'float Hash21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}',
    'float tri(float x){return abs(fract(x)*2.0-1.0);}',
    'float wobble(float x){float t=abs(fract(x)*2.0-1.0);return 1.0-t*t*(3.0-2.0*t);}',
    'vec3 KelvinColor(float seed){float k=fract(seed*17.13+0.31);return mix(mix(uStarRed,uStarYellow,smoothstep(0.08,0.46,k)),uStarBlue,smoothstep(0.54,0.92,k));}',
    'float StarCore(float d){return (uFrameA.z/max(d,0.003))*smoothstep(0.75,0.14,d);}',
    'float StarSpikes(vec2 q,float flare,vec4 sc){float r2=dot(q,q);if(r2>=0.7225)return 0.0;float r=sqrt(r2);vec2 rq=vec2(sc.x*q.x+sc.y*q.y,-sc.y*q.x+sc.x*q.y);float dTheta=abs(mod(atan(rq.y,rq.x)+sc.w+6.2831853,sc.z)-sc.w);if(dTheta>=1.45)return 0.0;float dPerp=r*sin(dTheta),dPara=r*cos(dTheta);float tip=smoothstep(0.0,0.2,dPara/max(r,1e-4));return (0.011/(dPerp+0.0085))*exp(-dPara*4.0)*tip*smoothstep(0.85,0.08,r)*flare*uFrameA.z*50.0;}',
    'void main(){vec2 sPixel=vUv*uFocalScale-uFocalOff;float repK=uFrameB.x,isLight=uFrameB.y,coreMask=1.0;vec2 wPixel=sPixel+uPanOff;bool hasRep=abs(repK)>1e-6;',
    'if(hasRep){vec2 d=sPixel-uRepCenter;float r=length(d),wMag=r+repK/(r+0.1);vec2 dir=r>1e-5?d/r:vec2(1.0,0.0);wPixel=uRepCenter+dir*max(0.0,wMag);coreMask=smoothstep(-0.04,0.02,wMag);}',
    'mat2 totRot=mat2(uRot.x,uRot.y,uRot.z,uRot.w),invRot=mat2(uRot.x,uRot.z,uRot.y,uRot.w);',
    'vec2 rotW=totRot*wPixel;vec3 starAccum=vec3(0.0);float weightAccum=0.0;bool hasSpikes=uFrameB.w>=0.5;float t0=uFrameA.x*0.1,t1=uFrameA.x*0.0333;',
    'for(int li=0;li<3;li++){float scale=li==0?uLayerScale.x:(li==1?uLayerScale.y:uLayerScale.z);float fade=li==0?uLayerFade.x:(li==1?uLayerFade.y:uLayerFade.z);vec2 shift=vec2(float(li)*151.1067);vec2 uvCore=rotW*scale+shift,gvCore=fract(uvCore)-0.5,idCore=floor(uvCore);',
    'vec2 stepDir=vec2(gvCore.x<0.0?-1.0:1.0,gvCore.y<0.0?-1.0:1.0);for(int iy=0;iy<2;iy++){for(int ix=0;ix<2;ix++){vec2 off=vec2(ix==0?0.0:stepDir.x,iy==0?0.0:stepDir.y);vec2 si=idCore+off;float seed=Hash21(si),size=fract(seed*345.32);vec2 pad=(vec2(wobble(seed*34.0+t0),wobble(seed*38.0+t1))-0.5)*0.72,dUv=gvCore-off-pad;float d2=dot(dUv,dUv);if(d2<0.7225){float w=d2<0.5625?StarCore(sqrt(d2))*coreMask:0.0;if(hasSpikes&&size>0.74){float fl=smoothstep(0.74,0.98,size)*(0.68+0.32*tri(uFrameA.y/(3.0*seed+1.0)+seed));w+=StarSpikes(invRot*dUv,fl,uSpCfg);}if(w>0.0005){float tw=w*mix(1.0,wobble(uFrameA.x+seed*6.2831),uFrameA.w)*size*fade;starAccum+=tw*KelvinColor(seed);weightAccum+=tw;}}}}}',
    'float vig=smoothstep(0.0,0.95,length(sPixel));vec3 sky=mix(mix(mix(uBgColor,uSurfaceColor,0.52),uBgColor,vig),mix(uBgColor,mix(uBgColor,uSurfaceColor,0.72),vig),isLight);',
    'vec3 avgStar=starAccum/max(weightAccum,1e-4),darkStar=mix(avgStar,uStarWhite,smoothstep(0.75,2.4,weightAccum)*0.55);',
    'vec3 darkOut=mix(mix(sky,min(uStarWhite,sky+starAccum*1.15),clamp(1.0-exp(-weightAccum*1.35),0.0,1.0)),uStarWhite,smoothstep(1.3,3.2,weightAccum)*0.45);',
    'vec3 lightOut=mix(sky,mix(avgStar,uSurfaceColor*0.18+avgStar*0.82,smoothstep(1.2,2.8,weightAccum)*0.22),clamp(1.0-exp(-weightAccum*1.85),0.0,1.0));',
    'if(uFrameB.z>0.5){float a=clamp(1.0-exp(-weightAccum*1.6),0.0,1.0);gl_FragColor=vec4(mix(darkStar,avgStar,isLight)*a,a);}else{gl_FragColor=vec4(clamp(mix(darkOut,lightOut,isLight),0.0,1.0),1.0);}}',
  ].join('\n'),
} as const;

export const GALAXY_UNIFORM_KEYS = [
  'uFrameA',
  'uFrameB',
  'uSpCfg',
  'uRot',
  'uLayerScale',
  'uLayerFade',
  'uBgColor',
  'uSurfaceColor',
  'uStarRed',
  'uStarYellow',
  'uStarBlue',
  'uStarWhite',
  'uFocalScale',
  'uFocalOff',
  'uRepCenter',
  'uPanOff',
] as const;

export const galaxyShaders = {
  DEFAULT_GALAXY_PALETTE,
  GALAXY_SHADERS,
  GALAXY_UNIFORM_KEYS,
  resolveGalaxyPalette,
  resolveGalaxyConfig,
  isGalaxyWebGLSupported,
  measureGalaxyCanvas,
} as const;
