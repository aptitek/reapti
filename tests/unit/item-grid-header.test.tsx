import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { ItemGridHeader } from '../../src/components/atoms/item-grid-header.tsx';

describe('ItemGridHeader Atom', () => {
  it('renders title, count, orientation toggle, and collapse toggle', () => {
    const html = renderToStaticMarkup(
      <ItemGridHeader
        title="Modules"
        count={9}
        orientation="vertical"
        collapsed={false}
        collapsible
        allowOrientationToggle
        viewportId="grid-viewport"
        onToggleCollapse={() => undefined}
        onToggleOrientation={() => undefined}
      />
    );
    expect(html).toContain('class="ig_header"');
    expect(html).toContain('Modules');
    expect(html).toContain('data-testid="item-grid-count"');
    expect(html).toContain('>9<');
    expect(html).toContain('aria-label="Switch to horizontal scroll"');
    expect(html).toContain('aria-label="Collapse item grid"');
    expect(html).toContain('aria-expanded="true"');
    expect(html).toContain('aria-controls="grid-viewport"');
  });

  it('omits optional title and buttons when disabled and supports French collapsed state', () => {
    const html = renderToStaticMarkup(
      <ItemGridHeader
        count={0}
        orientation="horizontal"
        collapsed
        collapsible={false}
        allowOrientationToggle={false}
        viewportId="grid-viewport"
        locale="fr"
        onToggleCollapse={() => undefined}
        onToggleOrientation={() => undefined}
      />
    );
    expect(html).not.toContain('class="ig_title"');
    expect(html).not.toContain('data-testid="item-grid-orientation-toggle"');
    expect(html).not.toContain('data-testid="item-grid-collapse-toggle"');
  });
});
