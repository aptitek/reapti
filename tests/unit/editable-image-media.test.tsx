import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { EditableImageMedia } from '../../src/components/atoms/editable-image-media.tsx';

describe('EditableImageMedia Atom', () => {
  const noop = () => undefined;

  it('renders an unmasked read-only image without browse affordance', () => {
    const html = renderToStaticMarkup(
      <EditableImageMedia
        mode="image"
        src="https://cdn.test/hero.png"
        alt="Hero illustration"
        fallbackIcon="landscape"
        canEdit={false}
        testId="img-a"
        onBrowse={noop}
        onKeyDown={noop}
        onImgLoad={noop}
        onImgError={noop}
      />
    );
    expect(html).toContain('data-testid="img-a-stage"');
    expect(html).toContain('data-testid="img-a-surface"');
    expect(html).toContain('data-testid="img-a-img"');
    expect(html).toContain('class="eimg_img"');
    expect(html).toContain('draggable="false"');
    expect(html).toContain('<img');
    expect(html).toContain('src="https://cdn.test/hero.png"');
    expect(html).toContain('alt="Hero illustration"');
    expect(html).not.toContain('m3e-shape');
    expect(html).not.toContain('role="button"');
    expect(html).not.toContain('data-testid="img-a-badge"');
  });

  it('wraps media in M3eShape when an MD3 shape is provided and shows editable badge', () => {
    const onBrowse = vi.fn();
    const html = renderToStaticMarkup(
      <EditableImageMedia
        mode="image"
        src="https://cdn.test/avatar.png"
        alt="Profile picture"
        shape="7-sided-cookie"
        fallbackIcon="person"
        canEdit
        locale="fr"
        testId="av"
        onBrowse={onBrowse}
        onKeyDown={noop}
        onImgLoad={noop}
        onImgError={noop}
      />
    );
    expect(html).toContain('m3e-shape');
    expect(html).toContain('data-testid="av-stage"');
    expect(html).toContain('data-testid="av-shape"');
    expect(html).toContain('data-shape="7-sided-cookie"');
    expect(html).toContain('role="button"');
    expect(html).toContain('tabindex="0"');
    expect(html).toContain('aria-label="Sélectionner un fichier local"');
    expect(html).toContain('data-testid="av-badge"');
  });

  it('renders loading skeleton and fallback icon states cleanly inside shape', () => {
    const loadingHtml = renderToStaticMarkup(
      <EditableImageMedia
        mode="loading"
        src=""
        alt=""
        shape="circle"
        fallbackIcon="person"
        canEdit={false}
        locale="en"
        testId="sk"
        onBrowse={noop}
        onKeyDown={noop}
        onImgLoad={noop}
        onImgError={noop}
      />
    );
    expect(loadingHtml).toContain('data-testid="sk-skeleton"');
    expect(loadingHtml).toContain('m3e_skel_bone');
    expect(loadingHtml).toContain('aria-label="Loading picture"');

    const fallbackHtml = renderToStaticMarkup(
      <EditableImageMedia
        mode="fallback"
        src=""
        alt=""
        fallbackIcon="landscape"
        canEdit={false}
        testId="fb"
        onBrowse={noop}
        onKeyDown={noop}
        onImgLoad={noop}
        onImgError={noop}
      />
    );
    expect(fallbackHtml).toContain('data-testid="fb-fallback"');
    expect(fallbackHtml).toContain('m3e-icon');
  });
});
