import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { ArcGauge } from '../../src/components/atoms/arc-gauge.tsx';

describe('ArcGauge', () => {
  it('renders a 270-degree horseshoe arc gauge with exact SVG attributes, track, active arc, and end dot', () => {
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
    expect(html).toContain('data-wavy="false"');
    expect(html).toContain('class="arc_gauge_svg"');
    expect(html).toContain('viewBox="0 0 100 100"');
    expect(html).toContain('fill="none"');
    expect(html).toContain('stroke-linecap="round"');
    expect(html).toContain('class="arc_gauge_track"');
    expect(html).toContain('class="arc_gauge_active"');
    expect(html).toContain('class="arc_gauge_dot"');
    expect(html).toContain('r="2"');
    expect(html).toContain('data-testid="arc-gauge-icon"');
    expect(html).toContain('data-testid="arc-gauge-value"');
    expect(html).toContain('data-testid="arc-gauge-subtitle"');
    expect(html).toContain('>72%<');
    expect(html).toContain('>Used<');
  });

  it('handles thin stroke dot radius floor, disabled end dot with track, and saturated wavy 360-deg arc', () => {
    const thinDotHtml = renderToStaticMarkup(
      <ArcGauge value={50} strokeWidth={4} />
    );
    expect(thinDotHtml).toContain('r="1.5"');

    const noDotHtml = renderToStaticMarkup(
      <ArcGauge value={50} showEndDot={false} />
    );
    expect(noDotHtml).toContain('class="arc_gauge_track"');
    expect(noDotHtml).not.toContain('class="arc_gauge_dot"');

    const html = renderToStaticMarkup(
      <ArcGauge
        value={100}
        startAngle={-90}
        sweepAngle={360}
        wavy
        showEndDot={false}
        locale="fr"
        animated={false}
        testId="arc-wavy"
      />
    );
    expect(html).toContain('aria-label="Jauge circulaire arquée"');
    expect(html).toContain('data-wavy="true"');
    expect(html).toContain('data-animated="false"');
    expect(html).not.toContain('class="arc_gauge_track"');
    expect(html).not.toContain('class="arc_gauge_dot"');
    expect(html).toContain(' L ');
    expect(html).not.toContain('data-testid="arc-wavy-icon"');
    expect(html).not.toContain('data-testid="arc-wavy-subtitle"');
  });
});
