import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { WaveGauge } from '../../src/components/atoms/wave-gauge.tsx';
import { findTreeNode } from './react-tree-helper.ts';

describe('WaveGauge', () => {
  it('renders a pentagon wave vessel with meter ARIA semantics and dual SVG wave layers', () => {
    const html = renderToStaticMarkup(
      <WaveGauge
        value={64}
        label="CPU"
        icon="memory"
        badgeText="68°C"
        className="custom-wave"
      />
    );
    expect(html).toContain('class="wave_gauge custom-wave"');
    expect(html).toContain('role="meter"');
    expect(html).toContain('aria-label="CPU"');
    expect(html).toContain('aria-valuemin="0"');
    expect(html).toContain('aria-valuemax="100"');
    expect(html).toContain('aria-valuenow="64"');
    expect(html).toContain('aria-valuetext="64%"');
    expect(html).toContain('data-shape="pentagon"');
    expect(html).toContain('data-tone="primary"');
    expect(html).toContain('data-size="md"');
    expect(html).toContain('data-animated="true"');
    expect(html).toContain('data-testid="wave-gauge-shape"');
    expect(html).toContain('data-testid="wave-gauge-fill"');
    expect(html).toContain('data-testid="wave-gauge-wave-front"');
    expect(html).toContain('data-testid="wave-gauge-wave-back"');
    expect(html).toContain('class="wave_gauge_svg wave_gauge_svg_back"');
    expect(html).toContain('class="wave_gauge_svg wave_gauge_svg_front"');
    expect(html).toContain('viewBox="0 0 200 120"');
    expect(html).toContain('preserveAspectRatio="none" aria-hidden="true"');
    expect(html).toContain('class="wave_gauge_path"');
    expect(html).toContain('data-testid="wave-gauge-icon"');
    expect(html).toContain('data-testid="wave-gauge-value"');
    expect(html).toContain('data-testid="wave-gauge-label"');
    expect(html).toContain('>64%<');
    expect(html).toContain('>CPU<');
    expect(html).toContain('data-testid="wave-gauge-badge"');
    expect(html).toContain('data-alert="false"');
    expect(html).toContain('>68°C<');

    const calmTree = WaveGauge({ value: 64, badgeText: '68°C' });
    const calmBadge = findTreeNode(
      calmTree,
      (p) => p.className === 'wave_gauge_badge_shape'
    );
    expect(calmBadge?.name).toBe('circle');
  });

  it('morphs shape on high load, renders alert badge, and syncs fill ratio ref', () => {
    const html = renderToStaticMarkup(
      <WaveGauge
        value={92}
        morphOnLoad
        badgeText="94°C"
        badgeAlert
        tone="error"
        size="lg"
        locale="fr"
        animated={false}
        testId="gpu-wave"
      />
    );
    expect(html).toContain('aria-label="Jauge liquide de ressource"');
    expect(html).toContain('data-shape="soft-burst"');
    expect(html).toContain('data-tone="error"');
    expect(html).toContain('data-size="lg"');
    expect(html).toContain('data-animated="false"');
    expect(html).toContain('data-alert="true"');
    expect(html).not.toContain('data-testid="gpu-wave-icon"');
    expect(html).not.toContain('data-testid="gpu-wave-label"');

    const alertTree = WaveGauge({
      value: 92,
      morphOnLoad: true,
      badgeText: '94°C',
      badgeAlert: true,
      testId: 'ref-wave',
    });
    const alertBadge = findTreeNode(
      alertTree,
      (p) => p.className === 'wave_gauge_badge_shape'
    );
    expect(alertBadge?.name).toBe('soft-burst');
    const fill = findTreeNode(
      alertTree,
      (p) => p['data-testid'] === 'ref-wave-fill'
    );
    const props = new Map<string, string>();
    (fill?.ref as (el: unknown) => void)({
      style: { setProperty: (k: string, v: string) => props.set(k, v) },
    });
    expect(props.get('--gauge-pct')).toBe('92%');
  });

  it('supports custom range, valueText, explicit ariaLabel, and omits badge when unset', () => {
    const html = renderToStaticMarkup(
      <WaveGauge
        value={30}
        min={20}
        max={60}
        valueText="30 W"
        ariaLabel="GPU Power"
        shape="gem"
      />
    );
    expect(html).toContain('aria-label="GPU Power"');
    expect(html).toContain('aria-valuenow="30"');
    expect(html).toContain('aria-valuetext="30 W"');
    expect(html).toContain('data-shape="gem"');
    expect(html).not.toContain('data-testid="wave-gauge-badge"');
  });
});
