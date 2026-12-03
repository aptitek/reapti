import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { GridTrackLayout } from '../../src/components/atoms/grid-track-layout.tsx';

describe('GridTrackLayout Atom', () => {
  it('renders responsive auto-fill grid with header, tracks, and footer slots', () => {
    const html = renderToStaticMarkup(
      <GridTrackLayout
        header="Head"
        footer="Foot"
        ariaLabel="Items"
        className="grid_extra"
      >
        Item 1
      </GridTrackLayout>
    );
    expect(html).toContain('data-flow="auto"');
    expect(html).toContain('data-testid="grid-track-layout"');
    expect(html).toContain('role="list"');
    expect(html).toContain('aria-label="Items"');
    expect(html).toContain('Head');
    expect(html).toContain('Item 1');
    expect(html).toContain('Foot');
    expect(html).toContain('grid_extra');
  });

  it('renders horizontal flow and empty fallback state when children are absent', () => {
    const emptyHtml = renderToStaticMarkup(
      <GridTrackLayout
        flow="horizontal"
        empty="Nothing here"
        dataTestId="empty-grid"
      />
    );
    expect(emptyHtml).toContain('data-flow="horizontal"');
    expect(emptyHtml).toContain('data-testid="empty-grid-empty"');
    expect(emptyHtml).toContain('Nothing here');
    expect(emptyHtml).not.toContain('data-testid="empty-grid-tracks"');
  });
});
