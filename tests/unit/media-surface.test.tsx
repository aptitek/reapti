import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { MediaSurface } from '../../src/components/atoms/media-surface.tsx';
import { findTreeNode } from './react-tree-helper.ts';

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
    expect(img).toContain('draggable="false"');
    expect(img).not.toContain('data-testid="av-shape"');

    const imgNoAlt = renderToStaticMarkup(
      <MediaSurface mode="image" src="https://example.com/b.png" />
    );
    expect(imgNoAlt).toContain('alt=""');

    const imgFallback = renderToStaticMarkup(<MediaSurface mode="image" />);
    expect(imgFallback).toContain('data-testid="media-surface-icon"');

    const initials = renderToStaticMarkup(
      <MediaSurface
        mode="initials"
        initials="AB"
        shape="circle"
        className="extra_media"
      />
    );
    expect(initials).toContain('data-mode="initials"');
    expect(initials).toContain('data-testid="media-surface-shape"');
    expect(initials).toContain('data-testid="media-surface-initials"');
    expect(initials).toContain('reapti-media-surface__fallback');
    expect(initials).toContain('reapti-media-surface__initials');
    expect(initials).toContain('AB');
    expect(initials).toContain('extra_media');

    const initialsNode = findTreeNode(
      MediaSurface({ mode: 'initials', initials: 'AB', shape: 'circle' }),
      (p) => p['data-testid'] === 'media-surface-initials'
    );
    expect(initialsNode?.className).toContain('reapti-media-surface__fallback');
    expect(initialsNode?.className).toContain('reapti-media-surface__initials');

    const initialsFallback = renderToStaticMarkup(
      <MediaSurface mode="initials" />
    );
    expect(initialsFallback).toContain('data-testid="media-surface-icon"');

    const icon = renderToStaticMarkup(
      <MediaSurface mode="icon" icon="landscape" />
    );
    expect(icon).toContain('data-testid="media-surface-icon"');

    const customIconNode = findTreeNode(
      MediaSurface({ mode: 'icon', icon: 'landscape' }),
      (p) => typeof p.name === 'string'
    );
    expect(customIconNode?.name).toBe('landscape');

    const defaultIconNode = findTreeNode(
      MediaSurface({ mode: 'icon' }),
      (p) => typeof p.name === 'string'
    );
    expect(defaultIconNode?.name).toBe('person');
  });
});
