import { describe, expect, it, vi } from 'vitest';
import { cardDragRuntime } from '../../src/theme/card-drag-runtime';

function makeHost() {
  const vars = new Map<string, string>();
  const attrs = new Map<string, string>();
  const captured: number[] = [];
  const released: number[] = [];
  const host = {
    style: {
      setProperty: (k: string, v: string) => void vars.set(k, v),
      removeProperty: (k: string) => {
        vars.delete(k);
        return '';
      },
    },
    setAttribute: (k: string, v: string) => void attrs.set(k, v),
    setPointerCapture: (id: number) => void captured.push(id),
    releasePointerCapture: (id: number) => void released.push(id),
  };
  return { host, vars, attrs, captured, released };
}

describe('cardDragRuntime', () => {
  it('ignores disabled drag, ignores tiny movement under threshold, and drags card smoothly past threshold', () => {
    const { host, vars, attrs, captured, released } = makeHost();

    cardDragRuntime.startDrag(
      { clientX: 10, clientY: 10, pointerId: 1, currentTarget: host },
      'c1',
      false
    );
    cardDragRuntime.startDrag(
      { clientX: 10, clientY: 10, pointerId: 1, currentTarget: null },
      'c1',
      true
    );
    expect(captured).toEqual([]);

    cardDragRuntime.moveDrag({ clientX: 20, clientY: 20, currentTarget: host });
    cardDragRuntime.endDrag({ clientX: 20, clientY: 20, currentTarget: host });
    cardDragRuntime.moveDrag({ clientX: 20, clientY: 20, currentTarget: null });
    cardDragRuntime.endDrag({ clientX: 20, clientY: 20, currentTarget: null });

    cardDragRuntime.startDrag(
      { clientX: 10, clientY: 10, pointerId: 2, currentTarget: host },
      'c1',
      true
    );
    expect(captured).toEqual([2]);

    cardDragRuntime.moveDrag({ clientX: 12, clientY: 11, currentTarget: host });
    expect(attrs.get('data-dragging')).toBeUndefined();

    cardDragRuntime.endDrag({
      clientX: 12,
      clientY: 11,
      pointerId: 2,
      currentTarget: host,
    });
    expect(released).toEqual([2]);
    expect(cardDragRuntime.consumeDragged(host)).toBe(false);

    cardDragRuntime.startDrag(
      { clientX: 10, clientY: 10, currentTarget: host },
      'c1',
      true
    );
    cardDragRuntime.moveDrag({ clientX: 16, clientY: 10, currentTarget: host });
    expect(attrs.get('data-dragging')).toBe('true');
    cardDragRuntime.moveDrag({ clientX: 40, clientY: 25, currentTarget: host });
    expect(vars.get('--ch-drag-x')).toBe('30px');
    expect(vars.get('--ch-drag-y')).toBe('15px');

    cardDragRuntime.moveDrag({ clientX: 11, clientY: 10, currentTarget: host });
    expect(vars.get('--ch-drag-x')).toBe('1px');

    cardDragRuntime.endDrag({ clientX: 40, clientY: 25, currentTarget: host });
    expect(attrs.get('data-dragging')).toBe('false');
    expect(vars.has('--ch-drag-x')).toBe(false);
    expect(cardDragRuntime.consumeDragged(host)).toBe(true);
    expect(cardDragRuntime.consumeDragged(host)).toBe(false);
    expect(cardDragRuntime.consumeDragged(null)).toBe(false);
  });

  it('tracks drop zones via document.elementsFromPoint and dispatches hover, leave, and drop', () => {
    const { host } = makeHost();
    const onHover = vi.fn();
    const onLeave = vi.fn();
    const onDrop = vi.fn();
    const zone = Object.assign(new EventTarget(), {
      hasAttribute: (name: string) => name === 'data-card-drop-zone',
    });
    const other = Object.assign(new EventTarget(), {
      hasAttribute: () => false,
    });

    cardDragRuntime.bindDropZone(null, { onHover, onLeave, onDrop });
    cardDragRuntime.bindDropZone(zone, { onHover, onLeave, onDrop });
    cardDragRuntime.bindDropZone(zone, { onHover, onLeave, onDrop });

    const prevDoc = globalThis.document;
    let hits: unknown[] = [other, zone];
    Object.defineProperty(globalThis, 'document', {
      configurable: true,
      value: { elementsFromPoint: () => hits },
    });

    try {
      cardDragRuntime.startDrag(
        { clientX: 0, clientY: 0, currentTarget: host },
        'ace',
        true
      );
      cardDragRuntime.moveDrag({
        clientX: 30,
        clientY: 0,
        currentTarget: host,
      });
      expect(onHover).toHaveBeenCalledWith('ace');

      hits = [other];
      cardDragRuntime.moveDrag({
        clientX: 40,
        clientY: 0,
        currentTarget: host,
      });
      expect(onLeave).toHaveBeenCalledTimes(1);

      hits = [zone];
      cardDragRuntime.endDrag({ clientX: 30, clientY: 0, currentTarget: host });
      expect(onDrop).toHaveBeenCalledWith('ace');
    } finally {
      Object.defineProperty(globalThis, 'document', {
        configurable: true,
        value: prevDoc,
      });
    }

    zone.dispatchEvent(new CustomEvent('reapti-card-drop', { detail: {} }));
    zone.dispatchEvent(new Event('reapti-card-drop'));
    expect(onDrop).toHaveBeenNthCalledWith(2, '');
    expect(onDrop).toHaveBeenNthCalledWith(3, '');
  });
});
