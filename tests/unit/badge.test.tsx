import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { Badge } from '../../src/components/atoms/badge.tsx';
import { findTreeNode } from './react-tree-helper.ts';

describe('Badge Atom (M3E Badge + MD3 Shapes)', () => {
  it('renders native M3eBadge without shape wrapper when shape is omitted', () => {
    const html = renderToStaticMarkup(<Badge size="xs">3</Badge>);
    expect(html).toContain('data-shape="pill"');
    expect(html).toContain('data-size="xs"');
    expect(html).toContain('data-tone="error"');
    expect(html).toContain('data-ring="false"');
    expect(html).toContain('data-interactive="false"');
    expect(html).toContain('data-testid="badge-native"');
    expect(html).not.toContain('data-testid="badge-shape"');
    expect(html).toContain('>3<');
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
