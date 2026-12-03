import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { CollectionHeader } from '../../src/components/atoms/collection-header.tsx';

describe('CollectionHeader Atom', () => {
  it('renders title, count badge, and actions slot conditionally', () => {
    const minimal = renderToStaticMarkup(<CollectionHeader />);
    expect(minimal).toContain('data-testid="collection-header"');
    expect(minimal).not.toContain('collection-header-title');
    expect(minimal).not.toContain('collection-header-count');
    expect(minimal).not.toContain('collection-header-actions');

    const full = renderToStaticMarkup(
      <CollectionHeader
        title="Gallery"
        count={7}
        actions="Expand"
        className="hdr_extra"
        dataTestId="gal-hdr"
      />
    );
    expect(full).toContain('data-testid="gal-hdr"');
    expect(full).toContain('data-testid="gal-hdr-title"');
    expect(full).toContain('Gallery');
    expect(full).toContain('data-testid="gal-hdr-count"');
    expect(full).toContain('7');
    expect(full).toContain('data-testid="gal-hdr-actions"');
    expect(full).toContain('Expand');
    expect(full).toContain('hdr_extra');
  });
});
