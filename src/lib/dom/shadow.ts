export interface ShadowPatchTarget {
  readonly hasAttribute: (name: string) => boolean;
  readonly setAttribute: (name: string, value: string) => void;
  readonly replaceChildren?: () => void;
  readonly insertAdjacentHTML: (position: InsertPosition, html: string) => void;
}

export interface LitUpdateHost {
  readonly updateComplete?: Promise<unknown>;
}

export type ShadowInsertMode = 'replace' | 'afterbegin' | 'beforeend';

export interface ShadowUpgradeSpec {
  readonly flagAttr: string;
  readonly html: string;
  readonly mode?: ShadowInsertMode;
}

function insertShadowHtml(
  target: ShadowPatchTarget,
  html: string,
  mode: ShadowInsertMode
): void {
  if (mode === 'replace') {
    target.replaceChildren?.();
    target.insertAdjacentHTML('afterbegin', html);
    return;
  }
  target.insertAdjacentHTML(mode, html);
}

function applyShadowUpgrade(
  target: ShadowPatchTarget,
  spec: ShadowUpgradeSpec
): boolean {
  if (target.hasAttribute(spec.flagAttr)) return false;
  target.setAttribute(spec.flagAttr, 'true');
  insertShadowHtml(target, spec.html, spec.mode ?? 'beforeend');
  return true;
}

function upgradeShadowOnce(
  target: ShadowPatchTarget | null | undefined,
  spec: ShadowUpgradeSpec
): boolean {
  return target ? applyShadowUpgrade(target, spec) : false;
}

function syncOnUpdateComplete(
  host: LitUpdateHost | null | undefined,
  task: () => void
): void {
  task();
  if (!host?.updateComplete) return;
  void host.updateComplete.then(task);
}

export const shadowDom = {
  upgradeShadowOnce,
  syncOnUpdateComplete,
} as const;
