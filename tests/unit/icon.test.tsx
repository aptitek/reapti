import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Icon, type IconHost } from '../../src/components/atoms/icon.tsx';
import {
  dockerIcon,
  githubIcon,
  pythonIcon,
} from '../../src/theme/brand-icon-paths.ts';
import { registerBrandIcon } from '../../src/theme/brand-icons.ts';

describe('Icon Atom (M3E + Tree-Shakeable MDI Brand Icons)', () => {
  it('renders direct path brand icons with accessible semantics and recipe class', () => {
    const html = renderToStaticMarkup(
      <Icon
        id="docker-icon"
        name="docker"
        path={dockerIcon}
        variant="rounded"
        filled={true}
        ariaLabel="Docker"
        className="brand-badge"
        dataTestId="docker-brand"
      />
    );

    expect(html).toContain('id="docker-icon"');
    expect(html).toContain('reapti-icon__root');
    expect(html).toContain('brand-badge');
    expect(html).toContain('role="img"');
    expect(html).toContain('aria-label="Docker"');
    expect(html).not.toContain('aria-hidden="true"');
    expect(html).toContain('data-icon-source="mdi"');
    expect(html).toContain('data-icon="docker"');
    expect(html).toContain('data-variant="rounded"');
    expect(html).toContain('data-filled="true"');
    expect(html).toContain('data-testid="docker-brand"');
  });

  it('supports registered brand icons by name and wires ref synchronization', () => {
    registerBrandIcon('python', pythonIcon);
    const html = renderToStaticMarkup(<Icon name="python" />);
    expect(html).toContain('aria-hidden="true"');
    expect(html).not.toContain('role="img"');
    expect(html).toContain('data-icon-source="mdi"');
    expect(html).toContain('data-variant="outlined"');
    expect(html).toContain('data-filled="false"');
    expect(html).toContain('data-testid="icon"');

    const inserted: string[] = [];
    const vars = new Map<string, string>();
    const host: IconHost = {
      insertAdjacentHTML: (_pos, markup) => void inserted.push(markup),
      style: { setProperty: (k, v) => void vars.set(k, v) },
    };
    const el = Icon({ path: githubIcon, opticalSize: 40 });
    const props = el.props as { ref?: (node: IconHost | null) => void };
    props.ref?.(host);
    expect(vars.get('--reapti-icon-size')).toBe('40px');
    expect(inserted[0]).toContain(githubIcon);
  });

  it('delegates standard Material Symbols names to native M3eIcon', () => {
    const html = renderToStaticMarkup(
      <Icon
        id="home-icon"
        name="home"
        variant="sharp"
        filled={true}
        weight={600}
        grade="high"
        opticalSize={28}
        ariaLabel="Home"
        dataTestId="m3e-home"
      />
    );

    expect(html).toContain('<m3e-icon');
    expect(html).toContain('id="home-icon"');
    expect(html).toContain('aria-label="Home"');
    expect(html).toContain('data-icon-source="m3e"');
    expect(html).toContain('data-icon="home"');
    expect(html).toContain('data-testid="m3e-home"');

    const decorativeHtml = renderToStaticMarkup(<Icon name="search" />);
    expect(decorativeHtml).toContain('<m3e-icon');
    expect(decorativeHtml).toContain('aria-hidden="true"');
    expect(decorativeHtml).toContain('data-testid="icon"');

    const homeEl = Icon({ name: 'home' });
    expect((homeEl.props as { name?: string }).name).toBe('home');

    const emptyEl = Icon({});
    expect((emptyEl.props as { name?: string }).name).toBe('');
  });
});
