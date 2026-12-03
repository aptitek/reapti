import { describe, expect, it, vi } from 'vitest';
import {
  cardDropZoneState,
  type CardDropZoneProps,
} from '../../src/theme/card-drop-zone-state';

type CardDropZoneDragEvent = Parameters<
  typeof cardDropZoneState.readDraggedCardId
>[0];
import { CARD_DRAG_MIME } from '../../src/theme/card-hand-state';

const makeDragEvent = (
  data: Readonly<Record<string, string>>
): CardDropZoneDragEvent => ({
  preventDefault: vi.fn(),
  dataTransfer: {
    getData: (type: string) => data[type] ?? '',
  },
});

describe('cardDropZoneState', () => {
  it('resolves defaults, capacity, drag payload, and status priority', () => {
    expect(cardDropZoneState.resolveZoneId({})).toBe('drop-zone');
    expect(cardDropZoneState.resolveZoneId({ id: 'slot-a' })).toBe('slot-a');
    expect(cardDropZoneState.resolveZoneId({ zoneId: 'arena' })).toBe('arena');
    expect(cardDropZoneState.resolveVariant({})).toBe('outlined');
    expect(cardDropZoneState.resolveVariant({ variant: 'tonal' })).toBe(
      'tonal'
    );
    expect(cardDropZoneState.resolveLayout({})).toBe('stack');
    expect(cardDropZoneState.resolveLayout({ layout: 'row' })).toBe('row');

    expect(cardDropZoneState.hasCapacity({})).toBe(true);
    expect(cardDropZoneState.hasCapacity({ disabled: true })).toBe(false);
    expect(
      cardDropZoneState.hasCapacity({
        maxCards: 1,
        cards: [{ id: 'c1', label: 'C1', content: '1' }],
      })
    ).toBe(false);
    expect(cardDropZoneState.hasCapacity({ maxCards: 2, cards: [] })).toBe(
      true
    );

    expect(cardDropZoneState.readDraggedCardId({})).toBe('');
    expect(
      cardDropZoneState.readDraggedCardId(
        makeDragEvent({ [CARD_DRAG_MIME]: 'ace' })
      )
    ).toBe('ace');
    expect(
      cardDropZoneState.readDraggedCardId(
        makeDragEvent({ 'text/plain': 'king' })
      )
    ).toBe('king');

    expect(cardDropZoneState.resolveStatus({}, 'none')).toBe('idle');
    expect(
      cardDropZoneState.resolveStatus(
        { cards: [{ id: 'c1', label: 'C1', content: '1' }] },
        'none'
      )
    ).toBe('occupied');
    expect(cardDropZoneState.resolveStatus({}, 'valid')).toBe('valid');
    expect(
      cardDropZoneState.resolveStatus({ status: 'active' }, 'invalid')
    ).toBe('active');
  });

  it('validates drops, handles dragOver/drop, and activates via click or keyboard', () => {
    const setDragState = vi.fn();
    const onCardDrop = vi.fn();
    const onZoneActivate = vi.fn();
    const props: CardDropZoneProps = {
      zoneId: 'battle',
      canDrop: (id) => id === 'ace',
      onCardDrop,
      onZoneActivate,
    };

    expect(cardDropZoneState.isDropAllowed(props, 'ace')).toBe(true);
    expect(cardDropZoneState.isDropAllowed(props, 'king')).toBe(false);
    expect(cardDropZoneState.isDropAllowed(props, '')).toBe(true);
    expect(cardDropZoneState.isDropAllowed({ disabled: true }, 'ace')).toBe(
      false
    );

    cardDropZoneState.handleDragOver(
      props,
      makeDragEvent({ [CARD_DRAG_MIME]: 'ace' }),
      setDragState
    );
    expect(setDragState).toHaveBeenCalledWith('valid');

    cardDropZoneState.handleDragOver(
      props,
      makeDragEvent({ [CARD_DRAG_MIME]: 'king' }),
      setDragState
    );
    expect(setDragState).toHaveBeenLastCalledWith('invalid');

    cardDropZoneState.handleDrop(
      props,
      makeDragEvent({ [CARD_DRAG_MIME]: 'king' }),
      setDragState
    );
    expect(onCardDrop).not.toHaveBeenCalled();

    cardDropZoneState.handleDrop(props, makeDragEvent({}), setDragState);
    expect(onCardDrop).not.toHaveBeenCalled();

    cardDropZoneState.handleDrop(
      props,
      makeDragEvent({ [CARD_DRAG_MIME]: 'ace' }),
      setDragState
    );
    expect(onCardDrop).toHaveBeenCalledWith('ace', 'battle');
    expect(setDragState).toHaveBeenLastCalledWith('none');

    const preventDefault = vi.fn();
    cardDropZoneState.handleZoneKeyDown(props, { key: 'Tab', preventDefault });
    expect(onZoneActivate).not.toHaveBeenCalled();

    cardDropZoneState.handleZoneKeyDown(props, {
      key: 'Enter',
      preventDefault,
    });
    cardDropZoneState.handleZoneKeyDown(props, { key: ' ', preventDefault });
    expect(onZoneActivate).toHaveBeenCalledTimes(2);

    cardDropZoneState.handleZoneActivate({ ...props, disabled: true });
    expect(onZoneActivate).toHaveBeenCalledTimes(2);

    const onCardFlip = vi.fn();
    const setFlipped = vi.fn();
    cardDropZoneState.handleZoneActivate(
      {
        cards: [{ id: 'ace', label: 'Ace', content: 'A', backContent: 'B' }],
        flipOnClick: true,
        onCardFlip,
      },
      { flippedIds: [], setFlipped }
    );
    expect(setFlipped).toHaveBeenCalledWith(['ace']);
    expect(onCardFlip).toHaveBeenCalledWith('ace', true);

    const noBackSet = vi.fn();
    cardDropZoneState.handleZoneActivate(
      { cards: [{ id: 'x', label: 'X', content: 'X' }], flipOnClick: true },
      { flippedIds: [], setFlipped: noBackSet }
    );
    expect(noBackSet).not.toHaveBeenCalled();

    const ctrlSet = vi.fn();
    cardDropZoneState.handleZoneActivate(
      {
        cards: [
          {
            id: 'ace',
            label: 'Ace',
            content: 'A',
            backContent: 'B',
            isFlipped: true,
          },
        ],
        flipOnClick: true,
        onCardFlip,
      },
      { flippedIds: [], setFlipped: ctrlSet }
    );
    expect(ctrlSet).not.toHaveBeenCalled();
    expect(onCardFlip).toHaveBeenLastCalledWith('ace', false);
  });
});
