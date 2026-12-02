import { M3eIcon } from '@m3e/react/icon';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { SplitChipSegmentItem } from '../../src/components/atoms/split-chip-segment.tsx';

describe('SplitChipSegmentItem Atom', () => {
  it('renders static segment with string icon and label without button or link elements', () => {
    const html = renderToStaticMarkup(
      <SplitChipSegmentItem
        segment={{ id: 'status', icon: 'check_circle', label: 'Active' }}
        position="start"
        tone="primary"
        testId="seg-status"
      />
    );
    expect(html).toContain('data-position="start"');
    expect(html).toContain('data-tone="primary"');
    expect(html).toContain('data-interactive="false"');
    expect(html).toContain('data-segment-id="status"');
    expect(html).toContain('data-testid="seg-status"');
    expect(html).toContain('data-icon="check_circle"');
    expect(html).toContain('Active');
    expect(html).not.toContain('<a ');
    expect(html).not.toContain('<button');
    expect(html).not.toContain('role="button"');
  });

  it('renders link segment with href, target, automatic rel, and custom ariaLabel', () => {
    const html = renderToStaticMarkup(
      <SplitChipSegmentItem
        segment={{
          id: 'docs',
          icon: 'open_in_new',
          label: 'Docs',
          href: 'https://example.org/docs',
          target: '_blank',
          ariaLabel: 'Open documentation',
        }}
        position="end"
        tone="tertiary"
        testId="seg-docs"
      />
    );
    expect(html).toContain('data-position="end"');
    expect(html).toContain('data-tone="tertiary"');
    expect(html).toContain('data-interactive="true"');
    expect(html).toContain('<a ');
    expect(html).toContain('href="https://example.org/docs"');
    expect(html).toContain('target="_blank"');
    expect(html).toContain('rel="noopener noreferrer"');
    expect(html).toContain('aria-label="Open documentation"');
    expect(html).toContain('split_chip_link');
    expect(html).not.toContain('<button');
  });

  it('renders custom ReactNode icon and omits empty icon or label cleanly', () => {
    const customIconHtml = renderToStaticMarkup(
      <SplitChipSegmentItem
        segment={{
          id: 'custom',
          icon: <M3eIcon name="star" data-icon="star" />,
        }}
        position="only"
        tone="warning"
        testId="seg-custom"
      />
    );
    expect(customIconHtml).toContain('class="split_chip_icon"');
    expect(customIconHtml).toContain('aria-hidden="true"');
    expect(customIconHtml).toContain('data-icon="star"');
    expect(customIconHtml).not.toContain('split_chip_label');

    const labelOnlyHtml = renderToStaticMarkup(
      <SplitChipSegmentItem
        segment={{ id: 'plain', label: 'Plain' }}
        position="middle"
        tone="surface"
        testId="seg-plain"
      />
    );
    expect(labelOnlyHtml).toContain('split_chip_label');
    expect(labelOnlyHtml).toContain('Plain');
    expect(labelOnlyHtml).not.toContain('split_chip_icon');
  });
});
