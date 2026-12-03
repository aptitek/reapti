import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { ScrollingHistogram } from '../../src/components/atoms/scrolling-histogram.tsx';
import { findTreeNode } from './react-tree-helper.ts';

describe('ScrollingHistogram', () => {
  it('renders dual-series area sparkline with exact SVG attributes, gridlines, live dots, and legend', () => {
    const html = renderToStaticMarkup(
      <ScrollingHistogram
        series={[
          { id: 'up', label: 'Upload', values: [4, 8, 12], tone: 'secondary' },
          {
            id: 'down',
            label: 'Download',
            values: [16, 32, 48],
            tone: 'tertiary',
          },
        ]}
        unit="MB/s"
        className="custom-hist"
      />
    );
    expect(html).toContain('class="scrolling_histogram custom-hist"');
    expect(html).toContain('role="img"');
    expect(html).toContain('aria-label="Scrolling telemetry histogram"');
    expect(html).toContain('data-mode="area"');
    expect(html).toContain('data-empty="false"');
    expect(html).toContain('class="scrolling_histogram_svg"');
    expect(html).toContain('viewBox="0 0 240 88"');
    expect(html).toContain('preserveAspectRatio="none" aria-hidden="true"');
    expect(html).toContain('class="scrolling_histogram_grid"');
    expect(html).toContain('class="scrolling_histogram_area"');
    expect(html).toContain('class="scrolling_histogram_line"');
    expect(html).toContain('class="scrolling_histogram_live_dot"');
    expect(html).toContain('12 MB/s');
    expect(html).toContain('48 MB/s');
  });

  it('renders vertical bars mode without grid, live dots, or legend when disabled', () => {
    const html = renderToStaticMarkup(
      <ScrollingHistogram
        series={[{ id: 'bw', label: 'BW', values: [10, 25, 40, 30] }]}
        mode="bars"
        showGrid={false}
        showLegend={false}
        showLiveDot={false}
        ariaLabel="Network bars"
        testId="hist-bars"
      />
    );
    expect(html).toContain('class="scrolling_histogram"');
    expect(html).toContain('aria-label="Network bars"');
    expect(html).toContain('data-mode="bars"');
    expect(html).not.toContain('class="scrolling_histogram_grid"');
    expect(html).toContain('class="scrolling_histogram_bar"');
    expect(html).not.toContain('scrolling_histogram_legend');
  });

  it('renders localized collecting state when empty and omits live dots in area mode when disabled', () => {
    const emptyHtml = renderToStaticMarkup(
      <ScrollingHistogram series={[]} locale="fr" testId="hist-empty" />
    );
    expect(emptyHtml).toContain('data-empty="true"');
    expect(emptyHtml).toContain('data-testid="hist-empty-empty"');
    expect(emptyHtml).toContain('data-testid="hist-empty-skeleton"');
    expect(emptyHtml).toContain('m3e-skeleton');
    expect(emptyHtml).toContain('class="scrolling_histogram_empty_label"');
    expect(emptyHtml).toContain('aria-label="Histogramme défilant réseau"');
    expect(emptyHtml).toContain('>Collecte en cours...<');
    expect(emptyHtml).not.toContain('scrolling_histogram_legend');

    const staticTree = ScrollingHistogram({
      series: [],
      animated: false,
      testId: 'hist-static',
    });
    const skel = findTreeNode(
      staticTree,
      (p) => p['data-testid'] === 'hist-static-skeleton'
    );
    expect(skel?.shape).toBe('rounded');
    expect(skel?.className).toBe('scrolling_histogram_skeleton');
    expect(skel?.['aria-hidden']).toBe('true');
    expect(skel?.animation).toBe('none');

    const waveTree = ScrollingHistogram({
      series: [],
      animated: true,
      testId: 'hist-wave',
    });
    const waveSkel = findTreeNode(
      waveTree,
      (p) => p['data-testid'] === 'hist-wave-skeleton'
    );
    expect(waveSkel?.animation).toBe('wave');

    const noDotHtml = renderToStaticMarkup(
      <ScrollingHistogram
        series={[{ id: 's', label: 'S', values: [1, 2, 3] }]}
        showLiveDot={false}
        testId="hist-no-dot"
      />
    );
    expect(noDotHtml).not.toContain('scrolling_histogram_live_dot');
  });
});
