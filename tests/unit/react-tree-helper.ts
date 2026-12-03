import React, { isValidElement, type ReactNode } from 'react';
import { vi } from 'vitest';

export type TreeProps = Record<string, unknown>;

export function runWithMockStates<T>(
  render: () => T,
  vals: readonly unknown[]
) {
  let idx = 0;
  const setters = vals.map(() => vi.fn());
  const spy = vi.spyOn(React, 'useState').mockImplementation(() => {
    const i = idx;
    idx += 1;
    return [vals[i], setters[i]];
  });
  try {
    return { tree: render(), setters };
  } finally {
    spy.mockRestore();
  }
}

export function findTreeNode(
  node: ReactNode,
  pred: (p: TreeProps) => boolean
): TreeProps | null {
  if (!node || typeof node !== 'object') return null;
  if (Array.isArray(node)) {
    for (const child of node) {
      const hit = findTreeNode(child, pred);
      if (hit) return hit;
    }
    return null;
  }
  if (!isValidElement<TreeProps>(node)) return null;
  if (pred(node.props)) return node.props;
  return findTreeNode(node.props.children as ReactNode, pred);
}
