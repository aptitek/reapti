import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { LoadingSkeleton } from '../../src/components/atoms/loading-skeleton.tsx';
import { findTreeNode } from './react-tree-helper.ts';

describe('LoadingSkeleton Atom', () => {
  it('renders expressive card skeleton by default with shimmer bones and M3eLoadingIndicator', () => {
    const html = renderToStaticMarkup(<LoadingSkeleton />);
    expect(html).toContain('class="m3e_skel"');
    expect(html).toContain('data-variant="card"');
    expect(html).toContain('data-elevation="1"');
    expect(html).toContain('role="listitem"');
    expect(html).toContain('aria-hidden="true"');
    expect(html).toContain('data-testid="loading-skeleton"');
    expect(html).toContain('m3e-loading-indicator');
    expect(html).toContain('m3e-skeleton');
    expect(html).toContain('m3e_skel_indicator');
    expect(html).toContain('m3e_skel_bone');
    expect(html).toContain('m3e_skel_title m3e_skel_bone');
    expect(html).toContain('m3e_skel_line m3e_skel_bone');
    expect(html).toContain('m3e_skel_pill m3e_skel_bone');
    const defBone = findTreeNode(
      LoadingSkeleton({}),
      (p) => p.className === 'm3e_skel_title m3e_skel_bone'
    );
    expect(defBone?.animation).toBe('wave');
    const pulseBone = findTreeNode(
      LoadingSkeleton({ animation: 'pulse' }),
      (p) => p.className === 'm3e_skel_title m3e_skel_bone'
    );
    expect(pulseBone?.animation).toBe('pulse');
  });

  it('renders timeline, schedule, and map variants with custom class, elevation, and test id', () => {
    const tl = renderToStaticMarkup(
      <LoadingSkeleton
        variant="timeline"
        elevation={2}
        animation="pulse"
        className="custom_sk"
        dataTestId="sk-tl"
      />
    );
    expect(tl).toContain('class="tl_item m3e_skel custom_sk"');
    expect(tl).toContain('data-variant="timeline"');
    expect(tl).toContain('data-elevation="2"');
    expect(tl).toContain('data-testid="sk-tl"');
    expect(tl).toContain('role="listitem"');
    expect(tl).toContain('tl_axis');
    expect(tl).toContain('tl_stack');
    expect(tl).toContain('tl_lbl');
    expect(tl).toContain('m3e_skel_tl_node');
    expect(tl).toContain('m3e_skel_title m3e_skel_bone');
    expect(tl).toContain('m3e_skel_line m3e_skel_bone');

    const sch = renderToStaticMarkup(<LoadingSkeleton variant="schedule" />);
    expect(sch).toContain('data-variant="schedule"');
    expect(sch).not.toContain('role="listitem"');
    expect(sch).toContain('m3e_skel_sch_grid');
    expect(sch).toContain('m3e_skel_pill m3e_skel_bone');
    expect(sch.match(/m3e_skel_sch_block m3e_skel_bone/g)).toHaveLength(3);
    expect(sch).toContain('m3e-loading-indicator');

    const map = renderToStaticMarkup(
      <LoadingSkeleton variant="map" elevation={3} />
    );
    expect(map).toContain('data-variant="map"');
    expect(map).toContain('data-elevation="3"');
    expect(map).toContain('m3e_skel_map_canvas');
    expect(map.match(/m3e_skel_map_btn m3e_skel_bone/g)).toHaveLength(2);
    expect(map).toContain('m3e-loading-indicator');
  });
});
