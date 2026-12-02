import { resolve } from 'node:path';
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { startStaticServer } from './static-server.ts';

test.describe('EditableTextField Visual, Transition, Anti-Tamper & WCAG 2.2 AA E2E', () => {
  test('preserves exact typography on click-to-edit, animates MD3 Expressive notched frame, and supports pencil button & keyboard', async ({
    page,
  }) => {
    const { server, baseUrl } = await startStaticServer(
      resolve(process.cwd(), 'storybook-static')
    );

    try {
      await page.goto(
        `${baseUrl}/iframe.html?id=molecules-editabletextfield--headline-in-card&viewMode=story&theme=solarized&mode=light`
      );
      const root = page.locator('[data-testid="editable-text-field"]');
      const value = page.locator('[data-testid="editable-text-field-value"]');
      const label = page.locator('[data-testid="editable-text-field-label"]');
      const frame = page.locator('[data-testid="editable-text-field-frame"]');

      await expect(root).toBeVisible();
      await expect(root).toHaveAttribute('data-editing', 'false');

      const readMetrics = await page.evaluate(() => {
        const valEl = document.querySelector(
          '[data-testid="editable-text-field-value"]'
        ) as HTMLElement;
        const lblEl = document.querySelector(
          '[data-testid="editable-text-field-label"]'
        ) as HTMLElement;
        const frmEl = document.querySelector(
          '[data-testid="editable-text-field-frame"]'
        ) as HTMLElement;
        const vs = getComputedStyle(valEl);
        const ls = getComputedStyle(lblEl);
        const fs = getComputedStyle(frmEl);
        return {
          fontSize: vs.fontSize,
          fontWeight: vs.fontWeight,
          lineHeight: vs.lineHeight,
          labelOpacity: ls.opacity,
          frameTransition: fs.transitionDuration,
        };
      });

      expect(readMetrics.labelOpacity).toBe('0');
      expect(readMetrics.frameTransition).not.toBe('0s');

      // Click directly on the text to enter edit mode
      await value.click();
      await expect(root).toHaveAttribute('data-editing', 'true');
      await expect(value).toHaveAttribute('role', 'textbox');
      await expect(frame).toBeVisible();

      // Label smoothly animates to full opacity
      const readLabelOpacity = () =>
        label.evaluate((el) => Number.parseFloat(getComputedStyle(el).opacity));
      await expect.poll(readLabelOpacity).toBeGreaterThan(0.95);

      // Exact typography size & weight preserved between read-only and edit mode
      const editMetrics = await value.evaluate((el) => {
        const s = getComputedStyle(el);
        return {
          fontSize: s.fontSize,
          fontWeight: s.fontWeight,
          lineHeight: s.lineHeight,
        };
      });
      expect(editMetrics.fontSize).toBe(readMetrics.fontSize);
      expect(editMetrics.fontWeight).toBe(readMetrics.fontWeight);
      expect(editMetrics.lineHeight).toBe(readMetrics.lineHeight);

      // Edit-mode WCAG 2.2 AA check
      const editAxe = await new AxeBuilder({ page })
        .include('#storybook-root')
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze();
      expect(editAxe.violations).toEqual([]);

      // Cancel via Escape restores read-only mode
      await page.keyboard.press('Escape');
      await expect(root).toHaveAttribute('data-editing', 'false');

      // Enter edit mode via pencil-on-paper icon button
      await page
        .locator('[data-testid="editable-text-field-edit-btn"]')
        .click();
      await expect(root).toHaveAttribute('data-editing', 'true');

      await value.evaluate((el) => {
        el.textContent = 'MD3 Expressive Updated';
        el.dispatchEvent(new Event('input', { bubbles: true }));
      });
      await page.keyboard.press('Enter');
      await expect(root).toHaveAttribute('data-editing', 'false');
      await expect(value).toHaveText('MD3 Expressive Updated');
      await expect(
        page.locator('[data-testid="story-committed-output"]')
      ).toHaveText('MD3 Expressive Updated');
    } finally {
      server.close();
    }
  });

  test('enforces fixed email separator/suffix anti-tampering and commits valid email in a single field', async ({
    page,
  }) => {
    const { server, baseUrl } = await startStaticServer(
      resolve(process.cwd(), 'storybook-static')
    );

    try {
      await page.goto(
        `${baseUrl}/iframe.html?id=molecules-editabletextfield--email-with-fixed-domain&viewMode=story&theme=solarized&mode=dark`
      );
      const root = page.locator('[data-testid="email-editable"]');
      const value = page.locator('[data-testid="email-editable-value"]');
      const sepEl = page.locator('[data-testid="email-editable-separator"]');
      const sufEl = page.locator('[data-testid="email-editable-suffix"]');

      await expect(sepEl).toHaveText('@');
      await expect(sufEl).toHaveText('aptispace.fr');

      await value.click();
      await expect(root).toHaveAttribute('data-editing', 'true');

      // Attempt to tamper with domain by injecting @evil.com
      await value.evaluate((el) => {
        el.textContent = 'alice@evil.com';
        el.dispatchEvent(new Event('input', { bubbles: true }));
      });
      await page.locator('[data-testid="email-editable-confirm-btn"]').click();

      // Must remain in edit mode with error alert & aria-invalid="true"
      await expect(root).toHaveAttribute('data-editing', 'true');
      await expect(root).toHaveAttribute('data-invalid', 'true');
      await expect(value).toHaveAttribute('aria-invalid', 'true');
      await expect(
        page.locator('[data-testid="email-editable-error"]')
      ).toBeVisible();

      // Enter valid local part and commit
      await value.evaluate((el) => {
        el.textContent = 'claire.dupont';
        el.dispatchEvent(new Event('input', { bubbles: true }));
      });
      await page.locator('[data-testid="email-editable-confirm-btn"]').click();

      await expect(root).toHaveAttribute('data-editing', 'false');
      await expect(root).toHaveAttribute('data-invalid', 'false');
      await expect(value).toHaveText('claire.dupont');
      await expect(sepEl).toHaveText('@');
      await expect(sufEl).toHaveText('aptispace.fr');
      await expect(
        page.locator('[data-testid="story-committed-output"]')
      ).toHaveText('claire.dupont@aptispace.fr');
    } finally {
      server.close();
    }
  });
});
