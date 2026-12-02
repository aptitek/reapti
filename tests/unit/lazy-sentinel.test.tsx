import { isValidElement, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { LazySentinel } from '../../src/components/atoms/lazy-sentinel.tsx';
import { itemGridState } from '../../src/theme/item-grid-state.ts';

describe('LazySentinel Atom', () => {
  it('renders accessible load-more button with default and French labels', () => {
    const enHtml = renderToStaticMarkup(
      <LazySentinel onLoadMore={() => undefined} />
    );
    expect(enHtml).toContain('class="ig_footer"');
    expect(enHtml).toContain('aria-label="Load more items"');
    expect(enHtml).toContain('data-testid="item-grid-load-more"');

    const frHtml = renderToStaticMarkup(
      <LazySentinel
        onLoadMore={() => undefined}
        locale="fr"
        className="custom_sent"
        dataTestId="custom-more"
      />
    );
    expect(frHtml).toContain('class="ig_footer custom_sent"');
    expect(frHtml).toContain('aria-label="Charger plus d’éléments"');
    expect(frHtml).toContain('data-testid="custom-more"');

    const customAria = renderToStaticMarkup(
      <LazySentinel
        onLoadMore={() => undefined}
        ariaLabel="Fetch more events"
      />
    );
    expect(customAria).toContain('aria-label="Fetch more events"');
  });

  it('wires IntersectionObserver ref callback and button click to onLoadMore', () => {
    const onLoadMore = vi.fn();
    const obsSpy = vi
      .spyOn(itemGridState, 'observeSentinel')
      .mockReturnValue(undefined);
    const tree = LazySentinel({ onLoadMore, marginPx: 80 });
    expect(isValidElement(tree)).toBe(true);
    const props = tree.props as {
      ref?: (n: unknown) => void;
      children?: ReactNode;
    };
    props.ref?.(null);
    expect(obsSpy).toHaveBeenCalledWith(null, onLoadMore, 80);
    if (isValidElement<{ onClick?: () => void }>(props.children)) {
      props.children.props.onClick?.();
    }
    expect(onLoadMore).toHaveBeenCalledTimes(1);
    obsSpy.mockRestore();
  });
});
