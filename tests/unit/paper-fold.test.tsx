import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Box } from 'styled-system/jsx';
import { describe, expect, it } from 'vitest';
import { PaperFold } from '../../src/components/atoms/paper-fold.tsx';

describe('PaperFold Atom (Single-Instance 3D W-Fold Surface)', () => {
  it('renders single instance of child without duplicating the view across panels', () => {
    let mountCount = 0;
    function SingleInstanceView() {
      mountCount += 1;
      return <Box data-testid="unique-child-instance" />;
    }

    const html = renderToStaticMarkup(
      <PaperFold folds={2} ariaLabel="Interactive Folded Map">
        <SingleInstanceView />
      </PaperFold>
    );

    expect(mountCount).toBe(1);
    expect(html).toContain('data-testid="unique-child-instance"');
    expect(html.match(/unique-child-instance/g)).toHaveLength(1);
  });

  it('renders default unfolded state with localized ARIA attributes and 4 panels', () => {
    const html = renderToStaticMarkup(
      <PaperFold>
        <Box data-testid="child-box" />
      </PaperFold>
    );

    expect(html).toContain('data-testid="paper-fold-root"');
    expect(html).toContain('data-testid="paper-fold-viewport"');
    expect(html).toContain('data-testid="paper-fold-content"');
    expect(html).toContain('data-testid="paper-fold-creases"');
    expect(html).toContain('data-testid="paper-fold-elevation"');
    expect(html).toContain('paper_fold_root');
    expect(html).toContain('paper_fold_viewport');
    expect(html).toContain('paper_fold_content');
    expect(html).toContain('paper_fold_creases');
    expect(html).toContain('paper_fold_crease_panel');
    expect(html).toContain('paper_fold_elevation');
    expect(html).toContain('paper_fold_elevation_panel');
    expect(html).toContain('data-mode="css"');
    expect(html).toContain('data-folded="false"');
    expect(html).toContain('data-panels="4"');
    expect(html).toContain('aria-expanded="true"');
    expect(html).toContain('aria-label="Interactive 3D paper fold region"');
    expect(html).toContain('role="button"');
    expect(html).toContain('tabindex="0"');
    expect(html).toContain('data-panel-index="0" data-crease-even="true"');
    expect(html).toContain('data-panel-index="1" data-crease-even="false"');
    expect(html).toContain('data-panel-index="2" data-crease-even="true"');
    expect(html).toContain('data-panel-index="3" data-crease-even="false"');
    expect(html).not.toContain('data-panel-index="4"');

    const rootEl = PaperFold({ folds: 2, children: null });
    const viewport = (rootEl.props as { readonly children: ReactElement })
      .children;
    const viewportChildren = (
      viewport.props as { readonly children: readonly ReactElement[] }
    ).children;
    const creasesPanels = (
      viewportChildren[1]?.props as {
        readonly children: readonly ReactElement[];
      }
    ).children;
    expect(creasesPanels.map((panel) => panel.key)).toEqual([
      'creases-panel-0',
      'creases-panel-1',
      'creases-panel-2',
      'creases-panel-3',
    ]);
  });

  it('resolves French locale, custom id, custom dataTestId, defaultFolded, and controlled isFolded override', () => {
    const frFoldedHtml = renderToStaticMarkup(
      <PaperFold
        id="lyon-map-fold"
        dataTestId="custom-paper-fold"
        locale="fr"
        defaultFolded={true}
        folds={1}
      >
        <Box />
      </PaperFold>
    );
    expect(frFoldedHtml).toContain('id="lyon-map-fold"');
    expect(frFoldedHtml).toContain('data-testid="custom-paper-fold"');
    expect(frFoldedHtml).toContain('aria-label="Région pliable en papier 3D"');
    expect(frFoldedHtml).toContain('data-folded="true"');
    expect(frFoldedHtml).toContain('aria-expanded="false"');
    expect(frFoldedHtml).toContain('data-panels="2"');
    expect(frFoldedHtml).not.toContain('data-panel-index="2"');

    const controlledUnfoldedHtml = renderToStaticMarkup(
      <PaperFold isFolded={false} defaultFolded={true} ariaLabel="Custom Label">
        <Box />
      </PaperFold>
    );
    expect(controlledUnfoldedHtml).toContain('data-folded="false"');
    expect(controlledUnfoldedHtml).toContain('aria-expanded="true"');
    expect(controlledUnfoldedHtml).toContain('aria-label="Custom Label"');
  });

  it('normalizes folds and panels into even panel counts >= 2 and falls back to 4 for invalid values', () => {
    expect(
      renderToStaticMarkup(
        <PaperFold folds={3}>
          <Box />
        </PaperFold>
      )
    ).toContain('data-panels="6"');
    expect(
      renderToStaticMarkup(
        <PaperFold folds={0.5}>
          <Box />
        </PaperFold>
      )
    ).toContain('data-panels="2"');
    expect(
      renderToStaticMarkup(
        <PaperFold panels={3}>
          <Box />
        </PaperFold>
      )
    ).toContain('data-panels="4"');
    expect(
      renderToStaticMarkup(
        <PaperFold panels={1}>
          <Box />
        </PaperFold>
      )
    ).toContain('data-panels="2"');
    expect(
      renderToStaticMarkup(
        <PaperFold panels={6}>
          <Box />
        </PaperFold>
      )
    ).toContain('data-panels="6"');
    expect(
      renderToStaticMarkup(
        <PaperFold folds={0} panels={0}>
          <Box />
        </PaperFold>
      )
    ).toContain('data-panels="4"');
    expect(
      renderToStaticMarkup(
        <PaperFold folds={-2} panels={Number.NaN}>
          <Box />
        </PaperFold>
      )
    ).toContain('data-panels="4"');
  });

  it('renders 3D mesh canvas when mode="mesh" and WebGL is supported, and falls back to non-3D css mode otherwise', () => {
    const fallbackHtml = renderToStaticMarkup(
      <PaperFold mode="mesh" folds={2} defaultFolded={true}>
        <Box data-testid="fallback-child" />
      </PaperFold>
    );
    expect(fallbackHtml).toContain('data-mode="css"');
    expect(fallbackHtml).toContain('data-testid="fallback-child"');
    expect(fallbackHtml).not.toContain('paper-fold-mesh-canvas');

    const prevWin = Reflect.get(globalThis, 'window');
    try {
      Reflect.set(globalThis, 'window', {
        WebGLRenderingContext: function Gl() {},
      });

      const meshHtml = renderToStaticMarkup(
        <PaperFold
          mode="mesh"
          folds={3}
          defaultFolded={true}
          depth={0.35}
          radius={0.07}
          segments={48}
        >
          <Box data-testid="mesh-fallback-slot" />
        </PaperFold>
      );
      expect(meshHtml).toContain('data-mode="mesh"');
      expect(meshHtml).toContain('data-testid="paper-fold-mesh-canvas"');
      expect(meshHtml).toContain('paper_fold_mesh_canvas');
      expect(meshHtml).toContain('data-folded="true"');
      expect(meshHtml).toContain('data-folds="3"');
      expect(meshHtml).toContain('data-depth="0.35"');
      expect(meshHtml).toContain('data-radius="0.07"');
      expect(meshHtml).toContain('data-segments="48"');

      const forcedFallbackHtml = renderToStaticMarkup(
        <PaperFold mode="mesh" forceFallback={true} folds={2}>
          <Box data-testid="forced-fallback-child" />
        </PaperFold>
      );
      expect(forcedFallbackHtml).toContain('data-mode="css"');
      expect(forcedFallbackHtml).not.toContain('paper-fold-mesh-canvas');
    } finally {
      if (prevWin === undefined) {
        Reflect.deleteProperty(globalThis, 'window');
      } else {
        Reflect.set(globalThis, 'window', prevWin);
      }
    }
  });
});
