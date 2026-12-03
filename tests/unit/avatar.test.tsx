import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { Avatar } from '../../src/components/atoms/avatar.tsx';
import { findTreeNode } from './react-tree-helper.ts';

describe('Avatar Atom', () => {
  it('renders initials mode with default MD3 circle shape and accessible img role', () => {
    const html = renderToStaticMarkup(<Avatar name="Ada Lovelace" />);
    expect(html).toContain('role="img"');
    expect(html).toContain('aria-label="Ada Lovelace"');
    expect(html).toContain('data-shape="circle"');
    expect(html).toContain('data-size="md"');
    expect(html).toContain('data-tone="primary"');
    expect(html).toContain('data-mode="initials"');
    expect(html).toContain('data-ring="false"');
    expect(html).toContain('data-interactive="false"');
    expect(html).toContain('data-testid="avatar"');
    expect(html).toContain('data-testid="avatar-shape"');
    expect(html).toContain('data-testid="avatar-initials"');
    expect(html).toContain('>AL<');
  });

  it('renders image mode with custom MD3 shape, ring, className, and without duplicate img role', () => {
    const html = renderToStaticMarkup(
      <Avatar
        src="/portrait.png"
        alt="Marie Curie portrait"
        shape="7-sided-cookie"
        size="xl"
        tone="tertiary"
        ring
        className="custom_avatar"
        testId="marie"
      />
    );
    expect(html).toContain('class="avatar custom_avatar"');
    expect(html).toContain('class="avatar_img"');
    expect(html).toContain('draggable="false"');
    expect(html).not.toContain('role="img"');
    expect(html).toContain('data-shape="7-sided-cookie"');
    expect(html).toContain('data-size="xl"');
    expect(html).toContain('data-tone="tertiary"');
    expect(html).toContain('data-mode="image"');
    expect(html).toContain('data-ring="true"');
    expect(html).toContain('src="/portrait.png"');
    expect(html).toContain('alt="Marie Curie portrait"');
    expect(html).toContain('data-testid="marie-img"');
  });

  it('renders icon fallback mode with localized default aria-label', () => {
    const html = renderToStaticMarkup(
      <Avatar locale="fr" shape="flower" icon="smart_toy" />
    );
    expect(html).toContain('role="img"');
    expect(html).toContain('aria-label="Portrait utilisateur"');
    expect(html).toContain('data-shape="flower"');
    expect(html).toContain('data-mode="icon"');
    expect(html).toContain('data-testid="avatar-icon"');
    expect(html).toContain('class="avatar_icon"');
    expect(html).toContain('class="avatar_icon_glyph"');

    const tree = Avatar({ locale: 'fr', shape: 'flower', icon: 'smart_toy' });
    const iconWrapper = findTreeNode(
      tree,
      (p) => p['data-testid'] === 'avatar-icon'
    );
    expect(iconWrapper?.['aria-hidden']).toBe('true');
    const glyph = findTreeNode(
      tree,
      (p) => p.className === 'avatar_icon_glyph'
    );
    expect(glyph?.name).toBe('smart_toy');
    expect(glyph?.['aria-hidden']).toBe('true');

    const fallbackLabelHtml = renderToStaticMarkup(
      <Avatar ariaLabel="" alt="" name="Alan Turing" />
    );
    expect(fallbackLabelHtml).toContain('aria-label="Alan Turing"');
  });

  it('renders interactive link mode with safe rel and hidden decorative img alt', () => {
    const html = renderToStaticMarkup(
      <Avatar
        src="/ada.png"
        name="Ada Lovelace"
        href="#ada"
        target="_blank"
        shape="hexagon"
        testId="ada-link"
      />
    );
    expect(html).toContain('data-interactive="true"');
    expect(html).toContain('href="#ada"');
    expect(html).toContain('target="_blank"');
    expect(html).toContain('rel="noopener noreferrer"');
    expect(html).toContain('aria-label="Ada Lovelace"');
    expect(html).toContain('data-testid="ada-link-link"');
    expect(html).toContain('alt=""');
    expect(html).toContain('aria-hidden="true"');
  });

  it('renders interactive button mode and invokes onSelect handler', () => {
    const onSelect = vi.fn();
    const html = renderToStaticMarkup(
      <Avatar
        name="Grace Hopper"
        shape="sunny"
        testId="grace"
        onSelect={onSelect}
      />
    );
    expect(html).toContain('<button');
    expect(html).toContain('type="button"');
    expect(html).toContain('class="avatar_btn"');

    const tree = Avatar({
      name: 'Grace Hopper',
      shape: 'sunny',
      testId: 'grace',
      onSelect,
    });
    const btn = findTreeNode(tree, (p) => p['data-testid'] === 'grace-btn');
    expect(btn?.['aria-label']).toBe('GH - Grace Hopper');
    (btn?.onClick as () => void)();
    expect(onSelect).toHaveBeenCalledTimes(1);
  });
});
