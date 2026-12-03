import { describe, expect, it, vi } from 'vitest';
import {
  shadowDom,
  type ShadowPatchTarget,
} from '../../../../src/lib/dom/shadow.ts';

function createMockTarget(alreadyFlagged = false): {
  readonly target: ShadowPatchTarget;
  readonly setAttribute: ReturnType<typeof vi.fn>;
  readonly replaceChildren: ReturnType<typeof vi.fn>;
  readonly insertAdjacentHTML: ReturnType<typeof vi.fn>;
} {
  const attrs = new Set<string>(alreadyFlagged ? ['data-upgraded'] : []);
  const setAttribute = vi.fn((name: string) => {
    attrs.add(name);
  });
  const replaceChildren = vi.fn();
  const insertAdjacentHTML = vi.fn();
  return {
    target: {
      hasAttribute: (name) => attrs.has(name),
      setAttribute,
      replaceChildren,
      insertAdjacentHTML,
    },
    setAttribute,
    replaceChildren,
    insertAdjacentHTML,
  };
}

describe('shadowDom', () => {
  it('upgrades a shadow target once in beforeend, afterbegin, or replace mode', () => {
    expect(
      shadowDom.upgradeShadowOnce(null, {
        flagAttr: 'data-upgraded',
        html: '<span/>',
      })
    ).toBe(false);

    const a = createMockTarget();
    expect(
      shadowDom.upgradeShadowOnce(a.target, {
        flagAttr: 'data-upgraded',
        html: '<span/>',
      })
    ).toBe(true);
    expect(a.setAttribute).toHaveBeenCalledWith('data-upgraded', 'true');
    expect(a.insertAdjacentHTML).toHaveBeenCalledWith('beforeend', '<span/>');
    expect(a.replaceChildren).not.toHaveBeenCalled();

    // Second call is idempotent no-op
    expect(
      shadowDom.upgradeShadowOnce(a.target, {
        flagAttr: 'data-upgraded',
        html: '<span/>',
      })
    ).toBe(false);

    const b = createMockTarget();
    expect(
      shadowDom.upgradeShadowOnce(b.target, {
        flagAttr: 'data-upgraded',
        html: '<div/>',
        mode: 'replace',
      })
    ).toBe(true);
    expect(b.replaceChildren).toHaveBeenCalledTimes(1);
    expect(b.insertAdjacentHTML).toHaveBeenCalledWith('afterbegin', '<div/>');

    const insertNoReplace = vi.fn();
    const setAttrNoReplace = vi.fn();
    const targetWithoutReplace: ShadowPatchTarget = {
      hasAttribute: () => false,
      setAttribute: setAttrNoReplace,
      insertAdjacentHTML: insertNoReplace,
    };
    expect(
      shadowDom.upgradeShadowOnce(targetWithoutReplace, {
        flagAttr: 'data-upgraded',
        html: '<p/>',
        mode: 'replace',
      })
    ).toBe(true);
    expect(insertNoReplace).toHaveBeenCalledWith('afterbegin', '<p/>');
  });

  it('runs sync task immediately and again after Lit updateComplete resolves', async () => {
    const task = vi.fn();
    shadowDom.syncOnUpdateComplete(null, task);
    expect(task).toHaveBeenCalledTimes(1);

    const task2 = vi.fn();
    shadowDom.syncOnUpdateComplete(
      { updateComplete: Promise.resolve(true) },
      task2
    );
    expect(task2).toHaveBeenCalledTimes(1);
    await Promise.resolve();
    expect(task2).toHaveBeenCalledTimes(2);
  });
});
