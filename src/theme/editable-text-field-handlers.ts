import { domUtils } from './dom-utils';
import {
  editableTextFieldState,
  type EditableTextFieldEvent,
  type EditableTextFieldKeyEvent,
  type EditableTextFieldProps,
  type EditableTextFieldState,
} from './editable-text-field-state';

const { call, closest, prop } = domUtils;

const findValueHost = (origin: unknown): unknown =>
  call(closest(origin, '.etf'), 'querySelector', '.etf_value');

const readHostText = (el: unknown, fallback: string): string => {
  const text = prop(el, 'textContent');
  return typeof text === 'string' ? text : fallback;
};

const setHostText = (el: unknown, text: string): void => {
  if (!el || typeof el !== 'object') return;
  Reflect.set(el, 'textContent', text);
};

const isInternalFocus = (origin: unknown, related: unknown): boolean =>
  Boolean(related && call(closest(origin, '.etf'), 'contains', related));

const createKeyHandlers = (actions: {
  readonly onEnterEdit: (e?: EditableTextFieldEvent) => void;
  readonly onConfirm: (e?: EditableTextFieldEvent) => void;
  readonly onCancel: (e?: EditableTextFieldEvent) => void;
}) => ({
  onReadKeyDown: (e: EditableTextFieldKeyEvent) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault();
    actions.onEnterEdit(e);
  },
  onEditKeyDown: (e: EditableTextFieldKeyEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      actions.onConfirm(e);
    }
    if (e.key === 'Escape') {
      e.preventDefault();
      actions.onCancel(e);
    }
  },
});

const createBlurHandler = (
  p: EditableTextFieldProps,
  onConfirm: (e?: EditableTextFieldEvent) => void
) => ({
  onBlur: (e: EditableTextFieldEvent) => {
    if (p.commitOnBlur === false) return;
    if (isInternalFocus(e.currentTarget, e.relatedTarget)) return;
    onConfirm(e);
  },
});

const createCoreActions = (
  p: EditableTextFieldProps,
  st: EditableTextFieldState,
  tools: {
    readonly committed: string;
    readonly setState: (next: EditableTextFieldState) => void;
  }
) => ({
  onEnterEdit: (e?: EditableTextFieldEvent) => {
    const target = e?.currentTarget;
    tools.setState(
      editableTextFieldState.applyEnterEdit(p, st, tools.committed)
    );
    queueMicrotask(() => call(findValueHost(target), 'focus'));
  },
  onConfirm: (e?: EditableTextFieldEvent) => {
    const raw = readHostText(findValueHost(e?.currentTarget), st.liveDraft);
    tools.setState(editableTextFieldState.applyCommit(p, st, raw));
  },
  onCancel: (e?: EditableTextFieldEvent) => {
    setHostText(findValueHost(e?.currentTarget), tools.committed);
    tools.setState(editableTextFieldState.applyCancel(p, tools.committed));
  },
});

const createFieldHandlers = (
  p: EditableTextFieldProps,
  st: EditableTextFieldState,
  tools: {
    readonly committed: string;
    readonly setState: (next: EditableTextFieldState) => void;
  }
) => {
  const core = createCoreActions(p, st, tools);
  return {
    ...core,
    ...createKeyHandlers(core),
    ...createBlurHandler(p, core.onConfirm),
    onInput: (e: EditableTextFieldEvent) =>
      tools.setState(
        editableTextFieldState.applyInput(
          p,
          st,
          readHostText(e.currentTarget, '')
        )
      ),
  };
};

export const editableTextFieldHandlers = {
  findValueHost,
  readHostText,
  setHostText,
  isInternalFocus,
  createFieldHandlers,
};
