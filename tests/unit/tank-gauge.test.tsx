import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { TankGauge } from '../../src/components/atoms/tank-gauge.tsx';
import { gaugeMath } from '../../src/theme/gauge-math.ts';
import { findTreeNode } from './react-tree-helper.ts';

describe('TankGauge', () => {
  it('renders dual-layer inverted contrast tank with wavy crest, active icon, and synced fill ratio ref', () => {
    const html = renderToStaticMarkup(
      <TankGauge
        value={76}
        label="Battery"
        subtitle="Charging"
        icon="battery_full"
        activeIcon="bolt"
        active
        className="custom-tank"
      />
    );
    expect(html).toContain('class="tank_gauge custom-tank"');
    expect(html).toContain('role="meter"');
    expect(html).toContain('aria-label="Battery"');
    expect(html).toContain('aria-valuenow="76"');
    expect(html).toContain('aria-valuetext="76%"');
    expect(html).toContain('data-orientation="vertical"');
    expect(html).toContain('data-active="true"');
    expect(html).toContain('data-testid="tank-gauge-fill"');
    expect(html).toContain('tank_gauge_base');
    expect(html).toContain('tank_gauge_inverted');
    expect(html).toContain('aria-hidden="true" class="tank_gauge_waves"');
    expect(html).toContain('tank_gauge_wave_back');
    expect(html).toContain('tank_gauge_wave_front');
    expect(html.indexOf('tank_gauge_waves')).toBeLessThan(
      html.indexOf('data-testid="tank-gauge-fill"')
    );
    expect(html.match(/class="tank_gauge_wave_path"/g)).toHaveLength(2);
    expect(html).toContain(`d="${gaugeMath.buildWavePath(2, 6)}"`);
    expect(html).toContain('viewBox="0 0 200 120"');
    expect(html).toContain('preserveAspectRatio="none" aria-hidden="true"');
    expect(html).toContain('class="tank_gauge_wave_path"');
    expect(html).toContain('tank_gauge_active_icon');
    expect(html).toContain('>Battery<');
    expect(html).toContain('>Charging<');

    const tree = TankGauge({ value: 76, testId: 'ref-tank' });
    const root = findTreeNode(tree, (p) => p['data-testid'] === 'ref-tank');
    const props = new Map<string, string>();
    (root?.ref as (el: unknown) => void)({
      style: { setProperty: (k: string, v: string) => props.set(k, v) },
    });
    expect(props.get('--gauge-pct')).toBe('76%');
    expect(props.get('--gauge-rem')).toBe('24%');
  });

  it('omits wavy crest on horizontal tank even when wavy is true, and omits active icon when active without activeIcon', () => {
    const horizHtml = renderToStaticMarkup(
      <TankGauge
        value={45}
        orientation="horizontal"
        wavy
        active
        locale="fr"
        tone="primary"
        size="lg"
        testId="vram-tank"
      />
    );
    expect(horizHtml).toContain('aria-label="Jauge réservoir verticale"');
    expect(horizHtml).toContain('data-orientation="horizontal"');
    expect(horizHtml).toContain('data-tone="primary"');
    expect(horizHtml).toContain('data-size="lg"');
    expect(horizHtml).not.toContain('tank_gauge_waves');
    expect(horizHtml).not.toContain('tank_gauge_wave');
    expect(horizHtml).not.toContain('tank_gauge_active_icon');

    const flatVertHtml = renderToStaticMarkup(
      <TankGauge value={45} wavy={false} active={false} activeIcon="bolt" />
    );
    expect(flatVertHtml).not.toContain('tank_gauge_waves');
    expect(flatVertHtml).not.toContain('tank_gauge_active_icon');
  });
});
