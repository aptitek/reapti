import { renderToStaticMarkup } from 'react-dom/server';
import { Box } from 'styled-system/jsx';
import { describe, expect, it } from 'vitest';
import {
  FancyBorder,
  type FancyBorderHost,
} from '../../src/components/atoms/fancy-border.tsx';

function createFakeHost() {
  const vars = new Map<string, string>();
  const host: FancyBorderHost = {
    style: {
      setProperty: (name, value) => void vars.set(name, value),
      removeProperty: (name) => {
        const previous = vars.get(name) ?? '';
        vars.delete(name);
        return previous;
      },
    },
  };
  return { host, vars };
}

describe('FancyBorder Atom', () => {
  it('wraps any component with an animated ring overlay using default pill radius', () => {
    const html = renderToStaticMarkup(
      <FancyBorder id="cta-border" className="custom-border" dataTestId="cta">
        <Box data-testid="inner-btn">Action</Box>
      </FancyBorder>
    );

    expect(html).toContain('id="cta-border"');
    expect(html).toContain('custom-border');
    expect(html).toContain('reapti-fancy-border__root');
    expect(html).toContain('reapti-fancy-border__ring');
    expect(html).toContain('reapti-fancy-border__glow');
    expect(html).toContain('data-fancy-border="wrapper"');
    expect(html).toContain('data-display="inline"');
    expect(html).toContain('data-radius="full"');
    expect(html).toContain('data-paused="false"');
    expect(html).toContain('data-testid="cta"');
    expect(html).toContain('data-testid="cta-ring"');
    expect(html).toContain('aria-hidden="true"');
    expect(html).toContain('data-testid="inner-btn"');
  });

  it('supports block display, custom radius, paused state, and default testId', () => {
    const html = renderToStaticMarkup(
      <FancyBorder display="block" radius="large" paused={true}>
        <Box>Card</Box>
      </FancyBorder>
    );

    expect(html).toContain('data-display="block"');
    expect(html).toContain('data-radius="large"');
    expect(html).toContain('data-paused="true"');
    expect(html).toContain('reapti-fancy-border__root--display_block');
    expect(html).toContain('reapti-fancy-border__root--radius_large');
    expect(html).toContain('reapti-fancy-border__ring--paused_true');
    expect(html).toContain('data-testid="fancy-border"');
    expect(html).toContain('data-testid="fancy-border-ring"');
  });

  it('renders standalone overlay mode when no children are passed', () => {
    const html = renderToStaticMarkup(
      <FancyBorder
        id="face-ring"
        className="extra"
        radius="medium"
        paused={true}
      />
    );

    expect(html).toContain('id="face-ring"');
    expect(html).toContain('extra');
    expect(html).toContain('reapti-fancy-border__ring');
    expect(html).toContain('reapti-fancy-border__ring--radius_medium');
    expect(html).toContain('reapti-fancy-border__ring--paused_true');
    expect(html).toContain('reapti-fancy-border__glow');
    expect(html).not.toContain('reapti-fancy-border__root');
    expect(html).toContain('data-fancy-border="overlay"');
    expect(html).toContain('data-radius="medium"');
    expect(html).toContain('data-paused="true"');
    expect(html).toContain('data-testid="fancy-border"');
    expect(html).toContain('aria-hidden="true"');

    const defaultOverlayHtml = renderToStaticMarkup(<FancyBorder />);
    expect(defaultOverlayHtml).toContain('data-radius="large"');
    expect(defaultOverlayHtml).toContain(
      'reapti-fancy-border__ring--radius_large'
    );
  });

  it('bypasses wrapper or renders null when active is false', () => {
    const wrappedHtml = renderToStaticMarkup(
      <FancyBorder active={false}>
        <Box data-testid="plain-child">Plain</Box>
      </FancyBorder>
    );
    expect(wrappedHtml).toContain('data-testid="plain-child"');
    expect(wrappedHtml).not.toContain('reapti-fancy-border');

    expect(FancyBorder({ active: false })).toBeNull();
  });

  it('wires ref callbacks for both wrapper and overlay modes', () => {
    const { host, vars } = createFakeHost();

    const wrapperEl = FancyBorder({
      borderWidth: 3,
      shineDuration: 10,
      colors: ['primary', 'tertiary', 'secondary'],
      children: <Box />,
    });
    expect(wrapperEl).not.toBeNull();
    wrapperEl?.props.ref?.(host);
    expect(vars.get('--fancy-border-width')).toBe('3px');
    expect(vars.get('--fancy-border-duration')).toBe('10s');

    const overlayEl = FancyBorder({
      borderWidth: 4,
      radius: 'medium',
    });
    expect(overlayEl).not.toBeNull();
    overlayEl?.props.ref?.(host);
    expect(vars.get('--fancy-border-width')).toBe('4px');
  });
});
