import { cardFlightRuntime } from './card-flight-runtime';

const DROP_EV = 'reapti-card-drop';
const HOVER_EV = 'reapti-card-hover';
const LEAVE_EV = 'reapti-card-leave';
const DRAG_MIN_PX = 6;

type DragSession = Readonly<{
  cardId: string;
  startX: number;
  startY: number;
  active: boolean;
  hoveredZone: EventTarget | null;
}>;
type DragHost = Readonly<{
  style?: Readonly<{
    setProperty: (k: string, v: string) => void;
    removeProperty?: (k: string) => string;
  }>;
  setAttribute?: (k: string, v: string) => void;
  setPointerCapture?: (id: number) => void;
  releasePointerCapture?: (id: number) => void;
}>;
type DragPointerEv = Readonly<{
  clientX: number;
  clientY: number;
  pointerId?: number;
  currentTarget?: DragHost | null;
}>;
type DropZoneCallbacks = Readonly<{
  onHover: (cardId: string) => void;
  onLeave: () => void;
  onDrop: (cardId: string) => void;
}>;
type DropZoneHost = EventTarget &
  Readonly<{ addEventListener: (type: string, fn: EventListener) => void }>;

const sessions = new WeakMap<object, DragSession>();
const recentlyDragged = new WeakSet<object>();
const zoneSlots = new WeakMap<EventTarget, Set<DropZoneCallbacks>>();

const readProp = (obj: unknown, key: string): unknown =>
  obj && typeof obj === 'object' ? Reflect.get(obj, key) : undefined;
const readDetailCardId = (ev: Event): string => {
  const id = readProp(readProp(ev, 'detail'), 'cardId');
  return typeof id === 'string' ? id : '';
};
const emitZoneEvent = (
  target: EventTarget | null,
  type: string,
  id: string
): void => {
  if (target && typeof CustomEvent !== 'undefined')
    target.dispatchEvent(new CustomEvent(type, { detail: { cardId: id } }));
};
const getElementsAt = (x: number, y: number): Element[] =>
  typeof document !== 'undefined' && document.elementsFromPoint
    ? document.elementsFromPoint(x, y)
    : [];
const findDropZoneAt = (x: number, y: number): EventTarget | null =>
  getElementsAt(x, y).find((el) => el.hasAttribute('data-card-drop-zone')) ??
  null;
const setVar = (s: DragHost['style'], k: string, v: string): void => {
  if (s) s.setProperty(k, v);
};
const clearVar = (s: DragHost['style'], k: string): void => {
  if (s && s.removeProperty) s.removeProperty(k);
};
const setAttr = (h: DragHost, k: string, v: string): void => {
  if (h.setAttribute) h.setAttribute(k, v);
};
const applyDragVars = (h: DragHost, dx: number, dy: number): void => {
  setVar(h.style, '--ch-drag-x', `${Math.round(dx)}px`);
  setVar(h.style, '--ch-drag-y', `${Math.round(dy)}px`);
  setAttr(h, 'data-dragging', 'true');
};
const clearDragVars = (h: DragHost): void => {
  clearVar(h.style, '--ch-drag-x');
  clearVar(h.style, '--ch-drag-y');
  setAttr(h, 'data-dragging', 'false');
};
const capOn = (h: DragHost, id: number): void => {
  if (h.setPointerCapture) h.setPointerCapture(id);
};
const capOff = (h: DragHost, id: number): void => {
  if (h.releasePointerCapture) h.releasePointerCapture(id);
};
const syncCapture = (h: DragHost, id: number | undefined, on: boolean) => {
  if (id === undefined) return;
  return on ? capOn(h, id) : capOff(h, id);
};
const getSession = (host: DragHost | null | undefined) =>
  host ? sessions.get(host) : undefined;

function syncZoneHover(
  prev: EventTarget | null,
  next: EventTarget | null,
  cardId: string
): void {
  if (prev !== next) emitZoneEvent(prev, LEAVE_EV, cardId);
  emitZoneEvent(next, HOVER_EV, cardId);
}

function startDrag(ev: DragPointerEv, cardId: string, enabled: boolean): void {
  const host = ev.currentTarget;
  if (!enabled || !host) return;
  sessions.set(host, {
    cardId,
    startX: ev.clientX,
    startY: ev.clientY,
    active: false,
    hoveredZone: null,
  });
  syncCapture(host, ev.pointerId, true);
}

function updateDrag(host: DragHost, cur: DragSession, ev: DragPointerEv): void {
  const dx = ev.clientX - cur.startX;
  const dy = ev.clientY - cur.startY;
  if (!cur.active && Math.hypot(dx, dy) < DRAG_MIN_PX) return;
  applyDragVars(host, dx, dy);
  const zone = findDropZoneAt(ev.clientX, ev.clientY);
  syncZoneHover(cur.hoveredZone, zone, cur.cardId);
  sessions.set(host, { ...cur, active: true, hoveredZone: zone });
}

function moveDrag(ev: DragPointerEv): void {
  const host = ev.currentTarget;
  const cur = getSession(host);
  if (host && cur) updateDrag(host, cur, ev);
}

function finalizeDrag(host: DragHost, cur: DragSession, ev: DragPointerEv) {
  recentlyDragged.add(host);
  cardFlightRuntime.snapshotCard(cur.cardId, host);
  emitZoneEvent(cur.hoveredZone, LEAVE_EV, cur.cardId);
  const target = findDropZoneAt(ev.clientX, ev.clientY) ?? cur.hoveredZone;
  emitZoneEvent(target, DROP_EV, cur.cardId);
  clearDragVars(host);
}

const finishDrag = (host: DragHost, cur: DragSession, ev: DragPointerEv) => {
  sessions.delete(host);
  syncCapture(host, ev.pointerId, false);
  if (cur.active) finalizeDrag(host, cur, ev);
};
const endDrag = (ev: DragPointerEv): void => {
  const cur = getSession(ev.currentTarget);
  if (ev.currentTarget && cur) finishDrag(ev.currentTarget, cur, ev);
};

function consumeDragged(host: object | null | undefined): boolean {
  if (!host || !recentlyDragged.has(host)) return false;
  recentlyDragged.delete(host);
  return true;
}

const attachZoneListeners = (
  host: DropZoneHost,
  slot: Set<DropZoneCallbacks>
): void => {
  const cur = () => [...slot][0];
  host.addEventListener(HOVER_EV, (ev) => cur().onHover(readDetailCardId(ev)));
  host.addEventListener(LEAVE_EV, () => cur().onLeave());
  host.addEventListener(DROP_EV, (ev) => cur().onDrop(readDetailCardId(ev)));
};

function bindDropZone(host: DropZoneHost | null, cbs: DropZoneCallbacks): void {
  if (!host) return;
  const existing = zoneSlots.get(host);
  if (existing) return void (existing.clear(), existing.add(cbs));
  const slot = new Set<DropZoneCallbacks>([cbs]);
  zoneSlots.set(host, slot);
  attachZoneListeners(host, slot);
}

export const cardDragRuntime = {
  startDrag,
  moveDrag,
  endDrag,
  consumeDragged,
  bindDropZone,
} as const;
