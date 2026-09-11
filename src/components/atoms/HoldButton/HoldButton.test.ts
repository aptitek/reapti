import { describe, it, expect } from 'vitest';
import HoldButton from './HoldButton.js';

describe('HoldButton Atom', () => {
  it('exports HoldButton with correct displayName', () => {
    expect(HoldButton).toBeDefined();
    expect(HoldButton.displayName).toBe('HoldButton');
  });

  it('is a forwardRef component', () => {
    expect(typeof HoldButton).toBe('object');
  });
});
