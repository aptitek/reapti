import { isValidElement, type ReactNode } from 'react';

export type TreeProps = Record<string, unknown>;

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
