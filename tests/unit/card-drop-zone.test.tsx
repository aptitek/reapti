import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { CardDropZone } from '../../src/components/molecules/card-drop-zone';
import type {
  cardDropZoneState,
  CardDropZoneProps,
} from '../../src/theme/card-drop-zone-state';

type DropDragState = Parameters<typeof cardDropZoneState.resolveStatus>[1];
import { CARD_DRAG_MIME } from '../../src/theme/card-hand-state';

type AnyProps = Record<string, unknown>;

function runZoneWithState(
  props: CardDropZoneProps,
  initialDrag: DropDragState
) {
  const setDragState = vi.fn();
  const spy = vi
    .spyOn(React, 'useState')
    .mockImplementation(() => [initialDrag, setDragState]);
  try {
    return { tree: CardDropZone(props), setDragState };
  } finally {
    spy.mockRestore();
  }
}

describe('CardDropZone', () => {
  it('renders interactive empty slot, invalid French placeholder, and occupied cards', () => {
    const emptyHtml = renderToStaticMarkup(
      <CardDropZone
        zoneId="arena"
        label="Arena"
        variant="tonal"
        onZoneActivate={() => undefined}
        className="custom-zone"
      />
    );
    expect(emptyHtml).toContain('role="button"');
    expect(emptyHtml).toContain('tabindex="0"');
    expect(emptyHtml).toContain('class="card_drop_zone custom-zone"');
    expect(emptyHtml).toContain('data-testid="card-drop-zone"');
    expect(emptyHtml).toContain('data-testid="card-drop-zone-label"');
    expect(emptyHtml).toContain('data-testid="card-drop-zone-placeholder"');
    expect(emptyHtml).toContain('Drop or place a card here');
    expect(emptyHtml).toContain('data-status="idle"');
    expect(emptyHtml).toContain('Arena');

    const invalidHtml = renderToStaticMarkup(
      <CardDropZone status="invalid" locale="fr" />
    );
    expect(invalidHtml).toContain('class="card_drop_zone"');
    expect(invalidHtml).toContain('tabindex="-1"');
    expect(invalidHtml).toContain('data-interactive="false"');
    expect(invalidHtml).toContain('Zone de dépôt de cartes');
    expect(invalidHtml).toContain('Impossible de poser cette carte ici');

    const customAriaHtml = renderToStaticMarkup(
      <CardDropZone ariaLabel="Custom Slot" label="Arena" disabled={true} />
    );
    expect(customAriaHtml).toContain('Custom Slot');
    expect(customAriaHtml).toContain('aria-disabled="true"');

    const occupiedHtml = renderToStaticMarkup(
      <CardDropZone
        layout="row"
        cards={[{ id: 'c1', label: 'Solaris', content: 'SOLARIS' }]}
      />
    );
    expect(occupiedHtml).toContain('data-status="occupied"');
    expect(occupiedHtml).toContain('data-testid="card-drop-zone-card-c1"');
    expect(occupiedHtml).toContain('SOLARIS');
  });

  it('wires dragOver, dragLeave, drop, click, and keyboard handlers on both interactive and static zones', () => {
    const onCardDrop = vi.fn();
    const onZoneActivate = vi.fn();
    const { tree, setDragState } = runZoneWithState(
      {
        zoneId: 'arena',
        onCardDrop,
        onZoneActivate,
      },
      'none'
    );

    const root = tree.props as AnyProps;
    const dragEv = {
      preventDefault: vi.fn(),
      dataTransfer: {
        getData: (t: string) => (t === CARD_DRAG_MIME ? 'ace' : ''),
      },
    };
    (root.onDragOver as (ev: typeof dragEv) => void)(dragEv);
    expect(setDragState).toHaveBeenCalledWith('valid');

    (root.onDragLeave as () => void)();
    expect(setDragState).toHaveBeenLastCalledWith('none');

    (root.onDrop as (ev: typeof dragEv) => void)(dragEv);
    expect(onCardDrop).toHaveBeenCalledWith('ace', 'arena');

    (root.onClick as () => void)();
    (root.onKeyDown as (ev: { key: string }) => void)({ key: 'Enter' });
    expect(onZoneActivate).toHaveBeenCalledTimes(2);

    const staticRun = runZoneWithState(
      { zoneId: 'static', onCardDrop },
      'none'
    );
    const staticRoot = staticRun.tree.props as AnyProps;
    (staticRoot.onDragOver as (ev: typeof dragEv) => void)(dragEv);
    (staticRoot.onDragLeave as () => void)();
    (staticRoot.onDrop as (ev: typeof dragEv) => void)(dragEv);
    expect(onCardDrop).toHaveBeenCalledWith('ace', 'static');
  });
});
