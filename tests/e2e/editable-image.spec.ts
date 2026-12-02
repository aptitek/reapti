import { resolve } from 'node:path';
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { startStaticServer } from './static-server.ts';

const TINY_PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
  'base64'
);

async function expectZeroWcagViolations(page: Page): Promise<void> {
  const axe = await new AxeBuilder({ page })
    .include('#storybook-root')
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(axe.violations).toEqual([]);
}

test.describe('EditableImage Visual, MD3 Shapes, Interactions & WCAG 2.2 AA E2E', () => {
  test('renders read-only masked avatar with fixed 1:1 ratio, MD3 clip-path, and zero controls', async ({
    page,
  }) => {
    const { server, baseUrl } = await startStaticServer(
      resolve(process.cwd(), 'storybook-static')
    );

    try {
      await page.goto(
        `${baseUrl}/iframe.html?id=molecules-editableimage--read-only-masked-avatar&viewMode=story&theme=solarized&mode=light`
      );
      const root = page.locator('[data-testid="readonly-avatar"]');
      const stage = page.locator('[data-testid="readonly-avatar-stage"]');
      const shape = page.locator('[data-testid="readonly-avatar-shape"]');

      await expect(root).toBeVisible();
      await expect(root).toHaveAttribute('data-readonly', 'true');
      await expect(root).toHaveAttribute('data-editable', 'false');
      await expect(
        page.locator('[data-testid="readonly-avatar-controls"]')
      ).toHaveCount(0);

      const box = await stage.boundingBox();
      expect(box).not.toBeNull();
      expect(
        Math.abs((box?.width ?? 0) - (box?.height ?? 0))
      ).toBeLessThanOrEqual(2);

      const clipPath = await shape.evaluate((el) => {
        const wrapper = el.shadowRoot?.querySelector('.wrapper');
        return wrapper ? getComputedStyle(wrapper).clipPath : '';
      });
      expect(clipPath).toContain('polygon(');

      await expectZeroWcagViolations(page);
    } finally {
      server.close();
    }
  });

  test('supports click-to-browse file selection, URL entry, drag-drop, clipboard paste, outlined reset button, and WCAG 2.2 AA', async ({
    page,
  }) => {
    const { server, baseUrl } = await startStaticServer(
      resolve(process.cwd(), 'storybook-static')
    );

    try {
      await page.goto(
        `${baseUrl}/iframe.html?id=molecules-editableimage--editable-avatar-cookie&viewMode=story&theme=solarized&mode=light`
      );
      const root = page.locator('[data-testid="editable-avatar"]');
      const stage = page.locator('[data-testid="editable-avatar-stage"]');
      const editBtn = page.locator('[data-testid="editable-avatar-edit-btn"]');
      const urlInput = page.locator(
        '[data-testid="editable-avatar-url-input"]'
      );
      const resetBtn = page.locator(
        '[data-testid="editable-avatar-reset-btn"]'
      );
      const confirmBtn = page.locator(
        '[data-testid="editable-avatar-confirm-btn"]'
      );
      const img = page.locator('[data-testid="editable-avatar-img"]');

      await expect(root).toBeVisible();
      await expect(root).toHaveAttribute('data-editing', 'false');
      const popover = page.locator('[data-testid="editable-avatar-popover"]');
      await expect(popover).toHaveAttribute('data-open', 'false');
      await expect(popover).toBeHidden();
      await expect(editBtn).toBeVisible();
      const editTag = await editBtn.evaluate((el) => el.tagName.toLowerCase());
      expect(editTag).toBe('m3e-fab');
      await expect(resetBtn).toHaveCount(0);

      // Popover has MD3 spring open/close transition configured
      const popTransition = await popover.evaluate(
        (el) => getComputedStyle(el).transitionDuration
      );
      expect(popTransition).not.toBe('0s');

      // Compact footprint: root height matches stage height when not editing
      const rootBox = await root.boundingBox();
      const stageBox = await stage.boundingBox();
      expect(
        Math.abs((rootBox?.height ?? 0) - (stageBox?.height ?? 0))
      ).toBeLessThanOrEqual(2);

      const initialSrc = (await img.getAttribute('src')) ?? '';
      expect(initialSrc.startsWith('data:image/svg+xml')).toBe(true);

      // Click EditableFieldActions pencil -> animates open floating universal URL bar and reveals outlined Reset in corner
      await editBtn.click();
      await expect(root).toHaveAttribute('data-editing', 'true');
      await expect(editBtn).toHaveCount(0);
      await expect(resetBtn).toBeVisible();
      await expect(resetBtn).toHaveAttribute('variant', 'outlined');
      await expect(popover).toHaveAttribute('data-open', 'true');
      await expect(urlInput).toBeVisible();
      const ctrlBox = await page
        .locator('[data-testid="editable-avatar-controls"]')
        .boundingBox();
      expect(ctrlBox?.width ?? 0).toBeGreaterThanOrEqual(280);

      // 1. Click image surface -> opens native file chooser -> fills URL with local blob: URL
      const [chooser] = await Promise.all([
        page.waitForEvent('filechooser'),
        stage.click(),
      ]);
      await chooser.setFiles({
        name: 'avatar.png',
        mimeType: 'image/png',
        buffer: TINY_PNG,
      });
      await expect(urlInput).toHaveValue(/^blob:/);
      await expect(img).toHaveAttribute('src', /^blob:/);

      // 2. Outlined reset button restores initial image
      await resetBtn.click();
      await expect(img).toHaveAttribute('src', initialSrc);

      // 3. Rejects unsafe URL scheme with accessible alert
      await urlInput.fill('javascript:alert(1)');
      await expect(root).toHaveAttribute('data-invalid', 'true');
      await expect(
        page.locator('[data-testid="editable-avatar-error"]')
      ).toBeVisible();

      // Reset clears invalid URL error
      await resetBtn.click();
      await expect(root).toHaveAttribute('data-invalid', 'false');

      // 4. Drag & drop image file onto stage fills URL with local blob: URL
      await stage.evaluate((el) => {
        const dt = new DataTransfer();
        dt.items.add(new File(['img'], 'dropped.png', { type: 'image/png' }));
        el.dispatchEvent(
          new DragEvent('drop', {
            bubbles: true,
            cancelable: true,
            dataTransfer: dt,
          })
        );
      });
      await expect(urlInput).toHaveValue(/^blob:/);

      // Reset then 5. Paste image from clipboard onto universal URL input
      await resetBtn.click();
      await urlInput.evaluate((el) => {
        const dt = new DataTransfer();
        dt.items.add(new File(['img'], 'pasted.png', { type: 'image/png' }));
        el.dispatchEvent(
          new ClipboardEvent('paste', {
            bubbles: true,
            cancelable: true,
            clipboardData: dt,
          })
        );
      });
      await expect(urlInput).toHaveValue(/^blob:/);

      await expectZeroWcagViolations(page);

      // Confirm via EditableFieldActions animates closing floating URL bar back to compact state
      await confirmBtn.click();
      await expect(root).toHaveAttribute('data-editing', 'false');
      await expect(popover).toHaveAttribute('data-open', 'false');
      await expect(popover).toBeHidden();
    } finally {
      server.close();
    }
  });

  test('verifies fixed 16:9 illustration aspect ratio, loading skeleton, avatar/landscape fallbacks, and MD3 shape gallery', async ({
    page,
  }) => {
    const { server, baseUrl } = await startStaticServer(
      resolve(process.cwd(), 'storybook-static')
    );

    try {
      await page.goto(
        `${baseUrl}/iframe.html?id=molecules-editableimage--loading-and-fallbacks&viewMode=story&theme=solarized&mode=dark`
      );
      await expect(
        page.locator('[data-testid="eimg-loading-avatar-skeleton"]')
      ).toBeVisible();
      await expect(
        page.locator('[data-testid="eimg-fallback-avatar-fallback"]')
      ).toBeVisible();
      const illuStage = page.locator(
        '[data-testid="eimg-fallback-illustration-stage"]'
      );
      await expect(illuStage).toBeVisible();
      const illuBox = await illuStage.boundingBox();
      expect(illuBox).not.toBeNull();
      const ratio = (illuBox?.width ?? 0) / (illuBox?.height ?? 1);
      expect(Math.abs(ratio - 16 / 9)).toBeLessThan(0.05);

      await page.goto(
        `${baseUrl}/iframe.html?id=molecules-editableimage--material-shape-gallery&viewMode=story&theme=solarized&mode=light`
      );
      for (const tid of [
        'shape-circle',
        'shape-cookie-4',
        'shape-cookie-7',
        'shape-cookie-12',
        'shape-flower',
        'shape-arch',
      ]) {
        const shapeEl = page.locator(`[data-testid="${tid}-shape"]`);
        await expect(shapeEl).toBeVisible();
        const clip = await shapeEl.evaluate((el) => {
          const w = el.shadowRoot?.querySelector('.wrapper');
          return w ? getComputedStyle(w).clipPath : '';
        });
        expect(clip).toContain('polygon(');
      }

      await expectZeroWcagViolations(page);
    } finally {
      server.close();
    }
  });
});
