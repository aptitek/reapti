import { resolve } from 'node:path';
import AxeBuilder from '@axe-core/playwright';
import { expect, type Page, test } from '@playwright/test';
import { startStaticServer } from './static-server.ts';

async function readItemBoxStyles(page: Page, selector: string) {
  return page.locator(selector).evaluate((el) => {
    const s = getComputedStyle(el);
    return {
      marginTop: Math.round(Number.parseFloat(s.marginTop)),
      marginBottom: Math.round(Number.parseFloat(s.marginBottom)),
      radius: Math.round(Number.parseFloat(s.borderTopLeftRadius)),
      hasShadow: s.boxShadow !== 'none',
    };
  });
}

async function runAxeAudit(page: Page) {
  const result = await new AxeBuilder({ page })
    .include('#storybook-root')
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  return result.violations;
}

async function verifyElevatedAccordion(page: Page, baseUrl: string) {
  await page.goto(
    `${baseUrl}/iframe.html?id=molecules-accordion--default-elevated&viewMode=story&theme=solarized&mode=dark&globals=theme:solarized;colorMode:dark`
  );
  const accordion = page.locator('[data-testid="accordion"]');
  await expect(accordion).toBeVisible();
  await expect(accordion).toHaveAttribute('data-variant', 'elevated');

  const triggerOne = page.locator('[data-testid="accordion-item-one-trigger"]');
  const triggerTwo = page.locator('[data-testid="accordion-item-two-trigger"]');
  const triggerThree = page.locator(
    '[data-testid="accordion-item-three-trigger"]'
  );

  await expect(triggerOne).toHaveAttribute('aria-expanded', 'true');
  await expect(triggerTwo).toHaveAttribute('aria-expanded', 'false');

  await triggerTwo.click();
  await expect(triggerTwo).toHaveAttribute('aria-expanded', 'true');
  await expect(triggerOne).toHaveAttribute('aria-expanded', 'false');

  await expect
    .poll(() => readItemBoxStyles(page, '[data-testid="accordion-item-two"]'))
    .toEqual({ marginTop: 8, marginBottom: 8, radius: 12, hasShadow: true });

  await triggerTwo.focus();
  await page.keyboard.press('ArrowDown');
  await expect(triggerThree).toBeFocused();
  await page.keyboard.press('Home');
  await expect(triggerOne).toBeFocused();
  await page.keyboard.press('End');
  await expect(triggerThree).toBeFocused();

  return runAxeAudit(page);
}

async function verifyFlushAccordion(page: Page, baseUrl: string) {
  await page.goto(
    `${baseUrl}/iframe.html?id=molecules-accordion--flush-always-open&viewMode=story&theme=solarized&mode=light&globals=theme:solarized;colorMode:light`
  );
  const accordion = page.locator('[data-testid="accordion"]');
  await expect(accordion).toBeVisible();
  await expect(accordion).toHaveAttribute('data-variant', 'flush');

  const triggerOne = page.locator('[data-testid="accordion-item-one-trigger"]');
  const triggerTwo = page.locator('[data-testid="accordion-item-two-trigger"]');
  await expect(triggerOne).toHaveAttribute('aria-expanded', 'true');
  await triggerTwo.click();
  await expect(triggerOne).toHaveAttribute('aria-expanded', 'true');
  await expect(triggerTwo).toHaveAttribute('aria-expanded', 'true');

  const flushRadius = await page
    .locator('[data-testid="accordion-item-one"]')
    .evaluate((el) =>
      Number.parseFloat(getComputedStyle(el).borderTopLeftRadius)
    );
  expect(flushRadius).toBe(0);

  for (const [width, height] of [
    [375, 812],
    [768, 1024],
    [1280, 800],
  ] as const) {
    await page.setViewportSize({ width, height });
    const overflow = await page.evaluate(() => ({
      doc: document.documentElement.scrollWidth - window.innerWidth,
      wide:
        (document
          .querySelector('[data-testid="accordion"]')
          ?.getBoundingClientRect().width ?? 0) >
        window.innerWidth + 1,
    }));
    expect(overflow.doc).toBeLessThanOrEqual(2);
    expect(overflow.wide).toBe(false);
  }

  return runAxeAudit(page);
}

async function withStorybookServer<T>(
  run: (baseUrl: string) => Promise<T>
): Promise<T> {
  const { server, baseUrl } = await startStaticServer(
    resolve(process.cwd(), 'storybook-static')
  );
  try {
    return await run(baseUrl);
  } finally {
    server.close();
  }
}

test.describe('Accordion Material Style 3.0 Visual, Keyboard & WCAG 2.2 AA E2E Verification', () => {
  test('verifies default elevated single-open toggle, active separation/elevation, keyboard navigation, and zero axe violations', async ({
    page,
  }) => {
    const violations = await withStorybookServer((url) =>
      verifyElevatedAccordion(page, url)
    );
    expect(violations).toEqual([]);
  });

  test('verifies flush edge-to-edge geometry, always-open multi-expand, and responsive layouts across viewports', async ({
    page,
  }) => {
    const violations = await withStorybookServer((url) =>
      verifyFlushAccordion(page, url)
    );
    expect(violations).toEqual([]);
  });
});
