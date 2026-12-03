import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { MediaSurface } from '../../src/components/atoms/media-surface.tsx';

describe('MediaSurface Atom', () => {
  it('renders loading, image, initials, and icon modes with optional M3eShape mask', () => {
    const loading = renderToStaticMarkup(
      <MediaSurface mode="loading" shape="circle" />
    );
    expect(loading).toContain('data-mode="loading"');
    expect(loading).toContain('data-testid="media-surface-shape"');
    expect(loading).toContain('data-testid="media-surface-loading"');
    expect(loading).toContain('m3e-loading-indicator');

    const img = renderToStaticMarkup(
      <MediaSurface
        mode="image"
        src="https://example.com/a.png"
        alt="Profile"
        dataTestId="av"
      />
    );
    expect(img).toContain('data-testid="av-img"');
    expect(img).toContain('src="https://example.com/a.png"');
    expect(img).toContain('alt="Profile"');
    expect(img).not.toContain('data-testid="av-shape"');

    const imgFallback = renderToStaticMarkup(<MediaSurface mode="image" />);
    expect(imgFallback).toContain('data-testid="media-surface-icon"');

    const initials = renderToStaticMarkup(
      <MediaSurface mode="initials" initials="AB" className="extra_media" />
    );
    expect(initials).toContain('data-testid="media-surface-initials"');
    expect(initials).toContain('AB');
    expect(initials).toContain('extra_media');

    const initialsFallback = renderToStaticMarkup(
      <MediaSurface mode="initials" />
    );
    expect(initialsFallback).toContain('data-testid="media-surface-icon"');

    const icon = renderToStaticMarkup(
      <MediaSurface mode="icon" icon="landscape" />
    );
    expect(icon).toContain('data-testid="media-surface-icon"');
  });
});
