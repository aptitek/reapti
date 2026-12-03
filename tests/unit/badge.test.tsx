import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { Badge } from '../../src/components/atoms/badge.tsx';
import { findTreeNode } from './react-tree-helper.ts';

describe('Badge Atom (M3E Badge + MD3 Shapes)', () => {
  it('renders native M3eBadge with native Material M3 sizes when shape is omitted', () => {
    const html = renderToStaticMarkup(<Badge size="small" />);
    expect(html).toContain('data-shape="pill"');
    expect(html).toContain('data-size="small"');
    expect(html).toContain('data-tone="error"');
    expect(html).toContain('data-ring="false"');
    expect(html).toContain('data-interactive="false"');
    expect(html).toContain('data-testid="badge-native"');
    expect(html).not.toContain('data-testid="badge-shape"');
    const medHtml = renderToStaticMarkup(<Badge>3</Badge>);
    expect(medHtml).toContain('data-size="medium"');
    expect(medHtml).toContain('>3<');
    const xsHtml = renderToStaticMarkup(<Badge size="xs">5</Badge>);
    expect(xsHtml).toContain('data-size="xs"');
    expect(xsHtml).toContain('>5<');
  });

  it('renders M3eBadge masked in any MD3 shape with ring, custom className, and explicit badgeSize', () => {
    const html = renderToStaticMarkup(
      <Badge
        shape="7-sided-cookie"
        size="sm"
        badgeSize="large"
        tone="inverse"
        ring
        active
        className="custom_badge"
        testId="overflow"
      >
        +99
      </Badge>
    );
    expect(html).toContain('class="badge custom_badge"');
    expect(html).toContain('data-shape="7-sided-cookie"');
    expect(html).toContain('data-size="sm"');
    expect(html).toContain('data-tone="inverse"');
    expect(html).toContain('data-ring="true"');
    expect(html).toContain('data-active="true"');
    expect(html).toContain('data-testid="overflow-shape"');
    expect(html).toContain('>+99<');

    const explicitTree = Badge({ size: 'sm', badgeSize: 'large', children: 1 });
    const explicitNative = findTreeNode(
      explicitTree,
      (p) => p['data-testid'] === 'badge-native'
    );
    expect(explicitNative?.size).toBe('large');

    const mappedTree = Badge({ size: 'sm', children: 1 });
    const mappedNative = findTreeNode(
      mappedTree,
      (p) => p['data-testid'] === 'badge-native'
    );
    expect(mappedNative?.size).toBe('medium');

    const sizeExpectations = [
      ['small', 'small'],
      ['medium', 'medium'],
      ['large', 'large'],
      ['xs', 'medium'],
      ['md', 'large'],
      ['lg', 'large'],
      ['xl', 'large'],
    ] as const;
    for (const [inputSize, expectedNative] of sizeExpectations) {
      const node = findTreeNode(
        Badge({ size: inputSize, children: 2 }),
        (p) => p['data-testid'] === 'badge-native'
      );
      expect(node?.size).toBe(expectedNative);
    }
  });

  it('renders interactive trigger button with ARIA attributes and invokes onSelect/onKeyDown', () => {
    const onSelect = vi.fn();
    const onKeyDown = vi.fn();
    const tree = Badge({
      children: '+5',
      shape: 'sunny',
      size: 'md',
      expanded: true,
      controlsId: 'card-1',
      ariaLabel: 'Show remaining members (+5)',
      testId: 'trig',
      onSelect,
      onKeyDown,
    });
    const btn = findTreeNode(tree, (p) => p['data-testid'] === 'trig-trigger');
    expect(btn?.type).toBe('button');
    expect(btn?.className).toBe('badge_btn');
    expect(btn?.['aria-expanded']).toBe(true);
    expect(btn?.['aria-controls']).toBe('card-1');
    expect(btn?.['aria-label']).toBe('Show remaining members (+5)');
    (btn?.onClick as () => void)();
    (btn?.onKeyDown as (e: { key: string }) => void)({ key: 'Escape' });
    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(onKeyDown).toHaveBeenCalledTimes(1);
    const clsHtml = renderToStaticMarkup(<Badge className="extra_b">9</Badge>);
    expect(clsHtml).toContain('class="badge extra_b"');
  });
});
