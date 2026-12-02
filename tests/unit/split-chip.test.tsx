import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { SplitChip } from '../../src/components/molecules/split-chip.tsx';

describe('SplitChip Molecule', () => {
  it('renders default chip geometry, gap separator, localized aria-label, and arbitrary N segments', () => {
    const html = renderToStaticMarkup(
      <SplitChip
        segments={[
          { id: 'env', icon: 'cloud', label: 'Prod', tone: 'primary' },
          { id: 'region', icon: 'public', label: 'EU-West' },
          { id: 'latency', label: '18ms', tone: 'info' },
          {
            id: 'logs',
            icon: 'open_in_new',
            label: 'Logs',
            tone: 'tertiary',
            href: '#logs',
          },
        ]}
      />
    );
    expect(html).toContain('role="group"');
    expect(html).toContain('aria-label="Split chip group"');
    expect(html).toContain('data-shape="chip"');
    expect(html).toContain('data-variant="tonal"');
    expect(html).toContain('data-size="md"');
    expect(html).toContain('data-separator="gap"');
    expect(html).toContain('data-count="4"');
    expect(html).toContain('data-testid="split-chip"');
    expect(html).toContain('data-testid="split-chip-segment-env"');
    expect(html).toContain('data-position="start"');
    expect(html).toContain('data-position="middle"');
    expect(html).toContain('data-position="end"');
    expect(html).toContain('data-tone="surface"');
    expect(html).not.toContain('split_chip_divider');
    expect(html).not.toContain('<button');
  });

  it('renders pill shape, divider separators between segments, custom tone fallback, and French locale', () => {
    const html = renderToStaticMarkup(
      <SplitChip
        shape="pill"
        variant="outlined"
        size="lg"
        separator="divider"
        tone="secondary"
        locale="fr"
        testId="course-pill"
        segments={[
          { id: 'dept', label: 'Maths', tone: 'primary' },
          { id: 'room', label: 'B12' },
          { id: 'link', label: 'Plan', href: '#map' },
        ]}
      />
    );
    expect(html).toContain('aria-label="Puce fractionnée"');
    expect(html).toContain('data-shape="pill"');
    expect(html).toContain('data-variant="outlined"');
    expect(html).toContain('data-size="lg"');
    expect(html).toContain('data-separator="divider"');
    expect(html).toContain('data-testid="course-pill-divider-1"');
    expect(html).toContain('data-testid="course-pill-divider-2"');
    expect(html).not.toContain('data-testid="course-pill-divider-0"');
    expect(html).toContain('data-tone="primary"');
    expect(html).toContain('data-tone="secondary"');
  });

  it('renders single-segment chip with only position and custom ariaLabel', () => {
    const html = renderToStaticMarkup(
      <SplitChip
        ariaLabel="Single status indicator"
        segments={[{ id: 'solo', label: 'Solo', tone: 'error' }]}
      />
    );
    expect(html).toContain('aria-label="Single status indicator"');
    expect(html).toContain('data-position="only"');
    expect(html).toContain('data-count="1"');
    expect(html).not.toContain('split_chip_divider');
  });

  it('renders chevron shape with interlocking segment positions and link semantics', () => {
    const html = renderToStaticMarkup(
      <SplitChip
        shape="chevron"
        variant="outlined"
        size="md"
        separator="gap"
        segments={[
          { id: 'draft', icon: 'edit_note', label: 'Draft', tone: 'surface' },
          { id: 'review', icon: 'rate_review', label: 'Review', tone: 'info' },
          {
            id: 'publish',
            icon: 'rocket_launch',
            label: 'Publish',
            tone: 'primary',
            href: '#publish',
          },
        ]}
      />
    );
    expect(html).toContain('data-shape="chevron"');
    expect(html).toContain('data-variant="outlined"');
    expect(html).toContain('data-position="start"');
    expect(html).toContain('data-position="middle"');
    expect(html).toContain('data-position="end"');
    expect(html).toContain('href="#publish"');
    expect(html).not.toContain('<button');
  });
});
