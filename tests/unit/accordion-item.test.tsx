import { type ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Box } from 'styled-system/jsx';
import { describe, expect, it, vi } from 'vitest';
import { AccordionItem } from '../../src/components/atoms/accordion-item.tsx';

describe('AccordionItem Atom', () => {
  it('renders expanded semantic heading button, string icon, subtitle, chevron, and region panel', () => {
    const html = renderToStaticMarkup(
      <AccordionItem
        item={{
          id: 'tokens',
          icon: 'palette',
          title: 'Design Tokens',
          subtitle: 'MD3 variables',
          content: 'Token details here.',
        }}
        expanded={true}
        position="first"
        triggerId="acc-header-tokens"
        panelId="acc-panel-tokens"
        testId="accordion-item-tokens"
        onToggle={() => undefined}
        onKeyDown={() => undefined}
      />
    );

    expect(html).toContain('class="accordion_item"');
    expect(html).toContain('data-expanded="true"');
    expect(html).toContain('data-position="first"');
    expect(html).toContain('data-disabled="false"');
    expect(html).toContain('data-item-id="tokens"');
    expect(html).toContain('data-testid="accordion-item-tokens"');
    expect(html).toContain('<h3 class="accordion_header">');
    expect(html).toContain('id="acc-header-tokens"');
    expect(html).toContain('aria-expanded="true"');
    expect(html).toContain('aria-controls="acc-panel-tokens"');
    expect(html).toContain('data-icon="palette"');
    expect(html).toContain('Design Tokens');
    expect(html).toContain('MD3 variables');
    expect(html).toContain('accordion_chevron');
    expect(html).toContain('role="region"');
    expect(html).toContain('aria-labelledby="acc-header-tokens"');
    expect(html).toContain('aria-hidden="false"');
    expect(html).toContain('Token details here.');
  });

  it('renders collapsed state, custom ReactNode icon, disabled attribute, and invokes toggle/keydown handlers', () => {
    const html = renderToStaticMarkup(
      <AccordionItem
        item={{
          id: 'locked',
          icon: <Box data-testid="custom-icon" />,
          title: 'Locked Section',
          content: 'Secret content',
          disabled: true,
        }}
        expanded={false}
        position="last"
        triggerId="acc-header-locked"
        panelId="acc-panel-locked"
        testId="accordion-item-locked"
        onToggle={() => undefined}
        onKeyDown={() => undefined}
      />
    );

    expect(html).toContain('data-expanded="false"');
    expect(html).toContain('data-disabled="true"');
    expect(html).toContain('disabled=""');
    expect(html).toContain('aria-expanded="false"');
    expect(html).toContain('aria-hidden="true"');
    expect(html).toContain('data-testid="custom-icon"');
    expect(html).not.toContain('accordion_subtitle');

    const onToggle = vi.fn();
    const onKeyDown = vi.fn();
    const tree = AccordionItem({
      item: { id: 'plain', title: 'Plain', content: 'Body' },
      expanded: false,
      position: 'only',
      triggerId: 'h-plain',
      panelId: 'p-plain',
      testId: 'acc-plain',
      onToggle,
      onKeyDown,
    });
    const headerEl = (
      tree.props as { readonly children: readonly ReactElement[] }
    ).children[0];
    const btnEl = (headerEl.props as { readonly children: ReactElement })
      .children;
    const btnProps = btnEl.props as {
      readonly 'data-testid'?: string;
      readonly onClick?: () => void;
      readonly onKeyDown?: (e: { key: string }) => void;
    };
    expect(btnProps['data-testid']).toBe('acc-plain-trigger');
    btnProps.onClick?.();
    btnProps.onKeyDown?.({ key: 'ArrowDown' });
    expect(onToggle).toHaveBeenCalledWith('plain');
    expect(onKeyDown).toHaveBeenCalledWith({ key: 'ArrowDown' });
  });
});
