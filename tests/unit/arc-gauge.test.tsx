import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { ArcGauge } from '../../src/components/atoms/arc-gauge.tsx';
import { findTreeNode } from './react-tree-helper.ts';

describe('ArcGauge', () => {
  it('renders M3E circular progress indicator with centered icon, value, and subtitle', () => {
    const html = renderToStaticMarkup(
      <ArcGauge
        value={72}
        label="Memory"
        subtitle="Used"
        icon="memory_alt"
        tone="tertiary"
        size="lg"
        className="custom-arc"
      />
    );
    expect(html).toContain('class="arc_gauge custom-arc"');
    expect(html).toContain('role="meter"');
    expect(html).toContain('aria-label="Memory"');
    expect(html).toContain('aria-valuenow="72"');
    expect(html).toContain('aria-valuetext="72%"');
    expect(html).toContain('data-tone="tertiary"');
    expect(html).toContain('data-size="lg"');
    expect(html).toContain('data-wavy="true"');
    expect(html).toContain('m3e-circular-progress-indicator');
    expect(html).toContain('class="arc_gauge_progress"');
    expect(html).toContain('data-testid="arc-gauge-progress"');
    expect(html).toContain('data-testid="arc-gauge-icon"');
    expect(html).toContain('data-testid="arc-gauge-value"');
    expect(html).toContain('data-testid="arc-gauge-subtitle"');
    expect(html).toContain('>72%<');
    expect(html).toContain('>Used<');

    const defaultTree = ArcGauge({ value: 72 });
    const defaultProg = findTreeNode(
      defaultTree,
      (p) => p['data-testid'] === 'arc-gauge-progress'
    );
    expect(defaultProg?.variant).toBe('wavy');
    expect(defaultProg?.value).toBe(72);
    expect(defaultProg?.max).toBe(100);
  });

  it('supports flat variant, localized fallback label, and optional icon/subtitle omission', () => {
    const html = renderToStaticMarkup(
      <ArcGauge
        value={100}
        wavy={false}
        locale="fr"
        animated={false}
        testId="arc-flat"
      />
    );
    expect(html).toContain('aria-label="Jauge circulaire arquée"');
    expect(html).toContain('data-wavy="false"');
    expect(html).toContain('data-animated="false"');
    expect(html).toContain('m3e-circular-progress-indicator');
    expect(html).toContain('data-testid="arc-flat-progress"');
    expect(html).not.toContain('data-testid="arc-flat-icon"');
    expect(html).not.toContain('data-testid="arc-flat-subtitle"');

    const flatTree = ArcGauge({ value: 60, wavy: false, testId: 'af' });
    const flatProg = findTreeNode(
      flatTree,
      (p) => p['data-testid'] === 'af-progress'
    );
    expect(flatProg?.variant).toBe('flat');
    expect(flatProg?.value).toBe(60);
  });
});
