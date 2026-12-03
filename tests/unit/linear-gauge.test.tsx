import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { LinearGauge } from '../../src/components/atoms/linear-gauge.tsx';
import { findTreeNode } from './react-tree-helper.ts';

describe('LinearGauge', () => {
  it('renders segmented linear gauge with header, indicator, remaining track, end dot, and fill ref', () => {
    const html = renderToStaticMarkup(
      <LinearGauge
        value={64}
        label="CPU Thermal"
        valueText="64°C"
        className="custom-linear"
      />
    );
    expect(html).toContain('class="linear_gauge custom-linear"');
    expect(html).toContain('role="meter"');
    expect(html).toContain('aria-label="CPU Thermal"');
    expect(html).toContain('aria-valuenow="64"');
    expect(html).toContain('aria-valuetext="64°C"');
    expect(html).toContain('data-wavy="false"');
    expect(html).toContain('data-dot="true"');
    expect(html).toContain('>CPU Thermal<');
    expect(html).toContain('>64°C<');
    expect(html).toContain('class="linear_gauge_indicator"');
    expect(html).toContain('class="linear_gauge_track"');

    const captured: Record<string, string> = {};
    const tree = LinearGauge({ value: 64, testId: 'ref-linear' });
    const node = findTreeNode(tree, (p) => p['data-testid'] === 'ref-linear');
    (node?.ref as (el: unknown) => void)({
      style: {
        setProperty(prop: string, val: string) {
          captured[prop] = val;
        },
      },
    });
    expect(captured['--gauge-pct']).toBe('64%');
    expect(captured['--gauge-rem']).toBe('36%');
  });

  it('renders wavy SVG path with exact attributes, handles 98% boundary, and supports label/value toggles', () => {
    const html = renderToStaticMarkup(
      <LinearGauge
        value={98}
        wavy
        showValue={false}
        showEndDot
        locale="fr"
        tone="tertiary"
        testId="linear-wavy"
      />
    );
    expect(html).toContain('aria-label="Barre de mesure linéaire"');
    expect(html).toContain('data-wavy="true"');
    expect(html).toContain('data-dot="false"');
    expect(html).not.toContain('linear_gauge_header');
    expect(html).toContain('class="linear_gauge_wavy_svg"');
    expect(html).toContain('viewBox="0 0 200 16"');
    expect(html).toContain('preserveAspectRatio="none"');
    expect(html).toContain('class="linear_gauge_wavy_path"');
    expect(html).toContain('fill="none"');
    expect(html).toContain('stroke-linecap="round"');
    expect(html).toContain('L 196 8');
    expect(html).not.toContain('class="linear_gauge_track"');

    const noDotHtml = renderToStaticMarkup(
      <LinearGauge value={50} showEndDot={false} />
    );
    expect(noDotHtml).toContain('data-dot="false"');
    expect(noDotHtml).toContain('linear_gauge_header');
    expect(noDotHtml).not.toContain('linear_gauge_label');
    expect(noDotHtml).toContain('>50%<');

    const labelOnlyHtml = renderToStaticMarkup(
      <LinearGauge value={50} label="Load" showValue={false} />
    );
    expect(labelOnlyHtml).toContain('>Load<');
    expect(labelOnlyHtml).not.toContain('linear_gauge_value');
  });
});
