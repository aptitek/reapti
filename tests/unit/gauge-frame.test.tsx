import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { GaugeFrame } from '../../src/components/atoms/gauge-frame.tsx';
import { gaugeMath } from '../../src/theme/gauge-math.ts';

describe('GaugeFrame Atom', () => {
  it('renders role=meter container with ARIA attributes and optional fill-ratio ref sync', () => {
    const html = renderToStaticMarkup(
      <GaugeFrame
        rootClass="arc_gauge"
        ariaLabel="CPU"
        min={0}
        max={100}
        value={42}
        valueText="42%"
        tone="primary"
        size="md"
        animated
        testId="cpu-gauge"
      >
        42%
      </GaugeFrame>
    );
    expect(html).toContain('role="meter"');
    expect(html).toContain('aria-label="CPU"');
    expect(html).toContain('aria-valuemin="0"');
    expect(html).toContain('aria-valuemax="100"');
    expect(html).toContain('aria-valuenow="42"');
    expect(html).toContain('aria-valuetext="42%"');
    expect(html).toContain('data-tone="primary"');
    expect(html).toContain('data-size="md"');
    expect(html).toContain('data-animated="true"');
    expect(html).toContain('data-testid="cpu-gauge"');

    const spy = vi
      .spyOn(gaugeMath, 'syncFillRatio')
      .mockImplementation(() => {});
    const tree = GaugeFrame({
      rootClass: 'wave_gauge',
      ariaLabel: 'RAM',
      min: 0,
      max: 100,
      value: 50,
      valueText: '50%',
      tone: 'info',
      size: 'sm',
      animated: false,
      ratio: 0.5,
      testId: 'ram-gauge',
      children: '50%',
    });
    const refFn = (tree.props as { ref?: (el: HTMLElement | null) => void })
      .ref;
    expect(typeof refFn).toBe('function');
    refFn?.(null);
    expect(spy).toHaveBeenCalledWith(null, 0.5);
    spy.mockRestore();

    const noRatioTree = GaugeFrame({
      rootClass: 'arc_gauge',
      ariaLabel: 'CPU',
      min: 0,
      max: 100,
      value: 42,
      valueText: '42%',
      tone: 'primary',
      size: 'md',
      animated: true,
      testId: 'cpu-no-ratio',
      children: '42%',
    });
    expect((noRatioTree.props as { ref?: unknown }).ref).toBeUndefined();
  });
});
