import { describe, expect, it } from 'vitest';
import * as theme from '../../src/theme/index.ts';

describe('src/theme barrel index', () => {
  it('re-exports shared theme utilities and runtimes', () => {
    expect(typeof theme.domUtils.pad2).toBe('function');
    expect(typeof theme.webglProgram.createProgram).toBe('function');
    expect(typeof theme.timelineState.clampIndex).toBe('function');
    expect(typeof theme.scheduleDrag.snapDelta).toBe('function');
    expect(typeof theme.analogClockPeriod.periodHandlePos).toBe('function');
    expect(typeof theme.itemGridState.resolveConfig).toBe('function');
    expect(typeof theme.editableTextFieldSecurity.validateEditableValue).toBe(
      'function'
    );
    expect(typeof theme.editableTextFieldState.resolveFieldIds).toBe(
      'function'
    );
    expect(typeof theme.editableTextFieldHandlers.createFieldHandlers).toBe(
      'function'
    );
    expect(typeof theme.splitChipState.resolveSegmentPosition).toBe('function');
  });
});
