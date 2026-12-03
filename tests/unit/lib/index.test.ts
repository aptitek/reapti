import { describe, expect, it } from 'vitest';
import {
  canvasGraphics,
  dateTimeFormat,
  drawAccretionRibbons,
  geometryMath,
  runtimeDom,
  scalarMath,
  selectionState,
  shadowDom,
  svgMath,
} from '../../../src/lib/index.ts';

describe('src/lib barrel', () => {
  it('re-exports all generalized library namespaces', () => {
    expect(typeof scalarMath.clamp).toBe('function');
    expect(typeof geometryMath.polarToCartesian).toBe('function');
    expect(typeof svgMath.buildArcPath).toBe('function');
    expect(typeof dateTimeFormat.formatDurationHuman).toBe('function');
    expect(typeof runtimeDom.createStateSlot).toBe('function');
    expect(typeof shadowDom.upgradeShadowOnce).toBe('function');
    expect(typeof canvasGraphics.measureCanvas).toBe('function');
    expect(typeof selectionState.resolveActiveIndex).toBe('function');
    expect(typeof drawAccretionRibbons).toBe('function');
  });
});
