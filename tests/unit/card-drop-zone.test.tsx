import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { CardDropZone } from '../../src/components/organisms/card-drop-zone';
import type {
  cardDropZoneState,
  CardDropZoneProps,
} from '../../src/theme/card-drop-zone-state';
import { cardDragRuntime } from '../../src/theme/card-drag-runtime';
import { cardFlightRuntime } from '../../src/theme/card-flight-runtime';
import { CARD_DRAG_MIME } from '../../src/theme/card-hand-state';
import { findTreeNode, runWithMockStates } from './react-tree-helper';

type DropDragState = Parameters<typeof cardDropZoneState.resolveStatus>[1];

type AnyProps = Record<string, unknown>;

function runZoneWithState(
  props: CardDropZoneProps,
  initialDrag: DropDragState
) {
  const { tree, setters } = runWithMockStates(
    () => CardDropZone(props),
    [initialDrag, []]
  );
  return { tree, setDragState: setters[0]!, setFlipped: setters[1]! };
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
        flipOnClick={true}
        cards={[{ id: 'c1', label: 'Solaris', content: 'SOLARIS' }]}
      />
    );
    expect(occupiedHtml).toContain('data-status="occupied"');
    expect(occupiedHtml).toContain('data-interactive="true"');
    expect(occupiedHtml).toContain('data-testid="card-drop-zone-card-c1"');
    expect(occupiedHtml).toContain('data-testid="card-drop-zone-flip-c1"');
    expect(occupiedHtml).toContain('SOLARIS');

    const emptyFlipHtml = renderToStaticMarkup(
      <CardDropZone flipOnClick={true} cards={[]} />
    );
    expect(emptyFlipHtml).toContain('data-interactive="false"');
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

    const zoneEl = new EventTarget();
    (root.ref as (el: EventTarget) => void)(zoneEl);
    zoneEl.dispatchEvent(
      new CustomEvent('reapti-card-hover', { detail: { cardId: 'king' } })
    );
    expect(setDragState).toHaveBeenLastCalledWith('valid');
    zoneEl.dispatchEvent(new CustomEvent('reapti-card-leave'));
    expect(setDragState).toHaveBeenLastCalledWith('none');
    zoneEl.dispatchEvent(
      new CustomEvent('reapti-card-drop', { detail: { cardId: 'king' } })
    );
    expect(setDragState).toHaveBeenLastCalledWith('none');
    expect(onCardDrop).toHaveBeenLastCalledWith('king', 'arena');

    const blockedRun = runZoneWithState(
      { zoneId: 'blocked', disabled: true, onCardDrop },
      'none'
    );
    const blockedEl = new EventTarget();
    ((blockedRun.tree.props as AnyProps).ref as (el: EventTarget) => void)(
      blockedEl
    );
    blockedEl.dispatchEvent(
      new CustomEvent('reapti-card-hover', { detail: { cardId: 'king' } })
    );
    expect(blockedRun.setDragState).toHaveBeenLastCalledWith('invalid');
    blockedEl.dispatchEvent(
      new CustomEvent('reapti-card-drop', { detail: { cardId: 'king' } })
    );
    expect(onCardDrop).toHaveBeenCalledTimes(2);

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

  it('tracks card host refs and handles drops with missing zoneId or onCardDrop', () => {
    const trackSpy = vi
      .spyOn(cardFlightRuntime, 'trackCard')
      .mockImplementation(() => undefined);
    const { tree } = runZoneWithState(
      { cards: [{ id: 'c1', label: 'Solaris', content: 'SOLARIS' }] },
      'none'
    );
    const cardNode = findTreeNode(
      tree,
      (p) => p['data-testid'] === 'card-drop-zone-card-c1'
    )!;
    const fakeEl = {};
    (cardNode.ref as (el: unknown) => void)(fakeEl);
    expect(trackSpy).toHaveBeenCalledWith('c1', fakeEl);
    trackSpy.mockRestore();

    const onCardDrop = vi.fn();
    const noZoneIdRun = runZoneWithState({ onCardDrop }, 'none');
    const noZoneEl = new EventTarget();
    ((noZoneIdRun.tree.props as AnyProps).ref as (el: EventTarget) => void)(
      noZoneEl
    );
    noZoneEl.dispatchEvent(
      new CustomEvent('reapti-card-drop', { detail: { cardId: 'queen' } })
    );
    expect(onCardDrop).toHaveBeenCalledWith('queen', '');

    const noCbRun = runZoneWithState({}, 'none');
    let capturedOnDrop: ((id: string) => void) | undefined;
    const bindSpy = vi
      .spyOn(cardDragRuntime, 'bindDropZone')
      .mockImplementation((_el, cbs) => {
        capturedOnDrop = cbs.onDrop;
      });
    ((noCbRun.tree.props as AnyProps).ref as (el: EventTarget) => void)(
      new EventTarget()
    );
    bindSpy.mockRestore();
    expect(() => capturedOnDrop?.('jack')).not.toThrow();
  });
});
