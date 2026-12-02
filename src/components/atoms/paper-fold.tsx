import type { ReactElement, ReactNode } from 'react';
import { Box } from 'styled-system/jsx';
import { resolveA11yString } from '../../i18n/strings';
import {
  type PaperFoldMode,
  mountPaperFoldMeshCanvas,
  resolveEffectivePaperFoldMode,
} from '../../theme/paper-fold-mesh';
import {
  type PaperFoldHost,
  type PaperFoldKeyEvent,
  type PaperFoldProps,
  paperFoldSpatial,
} from '../../theme/paper-fold-spatial';

export type { PaperFoldHost, PaperFoldKeyEvent, PaperFoldMode, PaperFoldProps };

type PaperFoldElement = ReactElement<{
  readonly ref?: (el: PaperFoldHost | null) => void;
  readonly onClick?: (e: {
    readonly currentTarget?: PaperFoldHost | null;
  }) => void;
  readonly onKeyDown?: (e: PaperFoldKeyEvent) => void;
}>;

const resolveAriaLabel = (p: PaperFoldProps): string =>
  p.ariaLabel || resolveA11yString(p.locale, 'paperFoldLabel');

function renderOverlay(count: number, name: string, cls: string): ReactNode {
  const ids = Array.from({ length: count }, (_, idx) => `${name}-panel-${idx}`);
  return (
    <Box
      className={`paper_fold_${name}`}
      aria-hidden="true"
      data-testid={`paper-fold-${name}`}
    >
      {ids.map((id, idx) => (
        <Box
          key={id}
          className={cls}
          data-panel-index={idx}
          data-crease-even={String(idx % 2 === 0)}
        />
      ))}
    </Box>
  );
}

function renderMeshCanvas(
  mode: PaperFoldMode,
  spec: { readonly isFolded: boolean; readonly count: number },
  p: PaperFoldProps
): ReactNode {
  if (mode !== 'mesh') return null;
  const attrs = paperFoldSpatial.resolveCanvasAttrs(spec, p);
  return (
    <Box
      key={attrs.key}
      as="canvas"
      ref={mountPaperFoldMeshCanvas}
      className="paper_fold_mesh_canvas"
      aria-hidden="true"
      data-testid="paper-fold-mesh-canvas"
      data-folded={attrs.folded}
      data-folds={attrs.folds}
      data-depth={attrs.depth}
      data-radius={attrs.radius}
      data-segments={attrs.segments}
    />
  );
}

function renderViewport(
  mode: PaperFoldMode,
  spec: { readonly isFolded: boolean; readonly count: number },
  props: PaperFoldProps
): ReactNode {
  return (
    <Box className="paper_fold_viewport" data-testid="paper-fold-viewport">
      <Box className="paper_fold_content" data-testid="paper-fold-content">
        {props.children}
      </Box>
      {renderOverlay(spec.count, 'creases', 'paper_fold_crease_panel')}
      {renderOverlay(spec.count, 'elevation', 'paper_fold_elevation_panel')}
      {renderMeshCanvas(mode, spec, props)}
    </Box>
  );
}

export function PaperFold(props: PaperFoldProps): PaperFoldElement {
  const isFolded = props.isFolded ?? Boolean(props.defaultFolded);
  const count = paperFoldSpatial.resolvePanelCount(props.panels, props.folds);
  const mode = resolveEffectivePaperFoldMode({
    mode: props.mode,
    forceFallback: props.forceFallback,
  });
  return (
    <Box
      ref={(el) => paperFoldSpatial.syncRoot(el, count, props)}
      id={props.id}
      role="button"
      tabIndex={0}
      className="paper_fold_root"
      aria-label={resolveAriaLabel(props)}
      aria-expanded={!isFolded}
      data-mode={mode}
      data-folded={String(isFolded)}
      data-panels={String(count)}
      data-testid={props.dataTestId ?? 'paper-fold-root'}
      onClick={(e) => paperFoldSpatial.handleToggle(props, e.currentTarget)}
      onKeyDown={(e) => paperFoldSpatial.handleKeyDown(props, e)}
    >
      {renderViewport(mode, { isFolded, count }, props)}
    </Box>
  );
}
