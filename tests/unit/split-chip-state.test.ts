import { describe, expect, it } from 'vitest';
import {
  type SplitChipShape,
  splitChipState,
} from '../../src/theme/split-chip-state';

describe('splitChipState pure helpers', () => {
  it('resolves segment positions across 0, 1, 2, and N segments', () => {
    expect(splitChipState.resolveSegmentPosition(0, 0)).toBe('only');
    expect(splitChipState.resolveSegmentPosition(0, 1)).toBe('only');
    expect(splitChipState.resolveSegmentPosition(0, 2)).toBe('start');
    expect(splitChipState.resolveSegmentPosition(1, 2)).toBe('end');
    expect(splitChipState.resolveSegmentPosition(0, 4)).toBe('start');
    expect(splitChipState.resolveSegmentPosition(1, 4)).toBe('middle');
    expect(splitChipState.resolveSegmentPosition(2, 4)).toBe('middle');
    expect(splitChipState.resolveSegmentPosition(3, 4)).toBe('end');
    expect(splitChipState.resolveSegmentPosition(-1, 3)).toBe('start');
    expect(splitChipState.resolveSegmentPosition(5, 3)).toBe('end');
  });

  it('resolves link rel safely for external and custom targets', () => {
    expect(splitChipState.resolveSegmentRel('_blank')).toBe(
      'noopener noreferrer'
    );
    expect(splitChipState.resolveSegmentRel('_blank', 'external')).toBe(
      'external'
    );
    expect(splitChipState.resolveSegmentRel('_self', '  nofollow  ')).toBe(
      'nofollow'
    );
    expect(splitChipState.resolveSegmentRel('_blank', '   ')).toBe(
      'noopener noreferrer'
    );
    expect(splitChipState.resolveSegmentRel('_self')).toBeUndefined();
    expect(splitChipState.resolveSegmentRel(undefined, '')).toBeUndefined();
  });

  it('resolves segment tone with segment, default, and surface fallback', () => {
    expect(splitChipState.resolveSegmentTone('error', 'primary')).toBe('error');
    expect(splitChipState.resolveSegmentTone(undefined, 'tertiary')).toBe(
      'tertiary'
    );
    expect(splitChipState.resolveSegmentTone(undefined, undefined)).toBe(
      'surface'
    );
  });

  it('identifies link segments only when non-empty href is provided', () => {
    expect(
      splitChipState.isSegmentLink({ id: 'a', href: 'https://example.com' })
    ).toBe(true);
    expect(splitChipState.isSegmentLink({ id: 'b', href: '#section' })).toBe(
      true
    );
    expect(splitChipState.isSegmentLink({ id: 'c', href: '   ' })).toBe(false);
    expect(splitChipState.isSegmentLink({ id: 'd', href: '' })).toBe(false);
    expect(splitChipState.isSegmentLink({ id: 'e' })).toBe(false);
  });

  it('resolves trimmed ariaLabel only when explicitly provided', () => {
    expect(
      splitChipState.resolveSegmentAriaLabel({
        id: 'a',
        ariaLabel: '  Inspect logs  ',
        label: 'Logs',
      })
    ).toBe('Inspect logs');
    expect(
      splitChipState.resolveSegmentAriaLabel({
        id: 'b',
        ariaLabel: '   ',
        label: 'Logs',
      })
    ).toBeUndefined();
    expect(
      splitChipState.resolveSegmentAriaLabel({ id: 'c', label: 'Logs' })
    ).toBeUndefined();
  });

  it('supports chip, pill, and chevron shapes in SplitChipShape', () => {
    const shapes: readonly SplitChipShape[] = ['chip', 'pill', 'chevron'];
    expect(shapes).toEqual(['chip', 'pill', 'chevron']);
    expect(splitChipState.resolveSegmentPosition(0, 1)).toBe('only');
    expect(splitChipState.resolveSegmentPosition(2, 3)).toBe('end');
  });
});
