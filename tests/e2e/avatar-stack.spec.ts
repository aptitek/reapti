import { resolve } from 'node:path';
import AxeBuilder from '@axe-core/playwright';
import { expect, type Page, test } from '@playwright/test';
import { startStaticServer } from './static-server.ts';

async function expectZeroAxeViolations(page: Page) {
  for (let attempt = 0; attempt < 5; attempt += 1) {
    try {
      const results = await new AxeBuilder({ page })
        .include('#storybook-root')
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze();
      expect(results.violations).toEqual([]);
      return;
    } catch (error) {
      const isBusy =
        error instanceof Error &&
        error.message.includes('Axe is already running');
      if (attempt === 4 || !isBusy) throw error;
      await page.waitForTimeout(150);
    }
  }
}

async function readCenterDelta(
  page: Page,
  outerSelector: string,
  innerSelector: string
) {
  return page.evaluate(
    ([outerSel, innerSel]) => {
      const outer = document.querySelector(outerSel)?.getBoundingClientRect();
      const inner = document.querySelector(innerSel)?.getBoundingClientRect();
      if (!outer || !inner) return null;
      return {
        dx: Math.abs(
          outer.left + outer.width / 2 - (inner.left + inner.width / 2)
        ),
        dy: Math.abs(
          outer.top + outer.height / 2 - (inner.top + inner.height / 2)
        ),
        widthRatio: inner.width / outer.width,
        heightRatio: inner.height / outer.height,
        outerWidth: outer.width,
        outerHeight: outer.height,
      };
    },
    [outerSelector, innerSelector] as const
  );
}

async function assertCentered(
  page: Page,
  selectors: readonly [string, string],
  tolerance: number
) {
  const delta = await readCenterDelta(page, selectors[0], selectors[1]);
  expect(delta).not.toBeNull();
  expect(delta!.dx).toBeLessThanOrEqual(tolerance);
  expect(delta!.dy).toBeLessThanOrEqual(tolerance);
  return delta!;
}

async function assertOverlap(page: Page, firstSel: string, secondSel: string) {
  const firstBox = await page.locator(firstSel).boundingBox();
  const secondBox = await page.locator(secondSel).boundingBox();
  expect(firstBox).not.toBeNull();
  expect(secondBox).not.toBeNull();
  expect(secondBox!.x).toBeLessThan(firstBox!.x + firstBox!.width);
}

async function readSlotZIndex(page: Page, selector: string): Promise<string> {
  return page.locator(selector).evaluate((el) => getComputedStyle(el).zIndex);
}

test.describe('Avatar & AvatarStack MD3 Shapes, Alignment, Hover & Overflow Card E2E', () => {
  test('renders all 35 Material Design 3 shapes and verifies exact centering of initials and image', async ({
    page,
  }) => {
    const { server, baseUrl } = await startStaticServer(
      resolve(process.cwd(), 'storybook-static')
    );

    try {
      await page.goto(
        `${baseUrl}/iframe.html?id=atoms-avatar--all-md-3-shapes&viewMode=story&theme=solarized&mode=light&globals=theme:solarized;colorMode:light`
      );
      await expect(page.locator('.avatar')).toHaveCount(35);

      for (const shape of ['circle', '7-sided-cookie', 'flower', 'hexagon']) {
        const delta = await assertCentered(
          page,
          [
            `[data-testid="avatar-shape-${shape}"]`,
            `[data-testid="avatar-shape-${shape}-initials"]`,
          ],
          2
        );
        expect(delta.outerWidth).toBeCloseTo(40, 0);
        expect(delta.outerHeight).toBeCloseTo(40, 0);
      }

      await expectZeroAxeViolations(page);

      await page.goto(
        `${baseUrl}/iframe.html?id=atoms-avatar--image-with-md-3-shape&viewMode=story&theme=solarized&mode=light&globals=theme:solarized;colorMode:light`
      );
      await expect(page.locator('[data-testid="avatar-img"]')).toBeVisible();
      const imgDelta = await assertCentered(
        page,
        ['[data-testid="avatar"]', '[data-testid="avatar-img"]'],
        1.5
      );
      expect(imgDelta.widthRatio).toBeCloseTo(1, 1);
      expect(imgDelta.heightRatio).toBeCloseTo(1, 1);

      await expectZeroAxeViolations(page);
    } finally {
      server.close();
    }
  });

  test('verifies compact overlap, hover fan-out animation, overflow card toggle, Escape close, and WCAG 2.2 AA', async ({
    page,
  }) => {
    const { server, baseUrl } = await startStaticServer(
      resolve(process.cwd(), 'storybook-static')
    );

    try {
      await page.goto(
        `${baseUrl}/iframe.html?id=organisms-avatarstack--expressive-md-3-shapes&viewMode=story&theme=solarized&mode=dark&globals=theme:solarized;colorMode:dark`
      );
      const stack = page.locator('[data-testid="avatar-stack"]');
      await expect(stack).toBeVisible();
      await expect(stack).toHaveAttribute('role', 'group');

      await assertOverlap(
        page,
        '[data-testid="avatar-stack-slot-m1"]',
        '[data-testid="avatar-stack-slot-m2"]'
      );
      await assertCentered(
        page,
        [
          '[data-testid="avatar-stack-avatar-m1"]',
          '[data-testid="avatar-stack-avatar-m1-initials"]',
        ],
        2
      );

      await page.locator('[data-testid="avatar-stack-slot-m1"]').hover();
      await expect
        .poll(() =>
          readSlotZIndex(page, '[data-testid="avatar-stack-slot-m1"]')
        )
        .toBe('10');

      const trigger = page.locator(
        '[data-testid="avatar-stack-overflow-trigger"]'
      );
      await expect(trigger).toHaveAttribute('aria-expanded', 'false');
      await trigger.click();

      const card = page.locator('[data-testid="avatar-stack-card"]');
      await expect(card).toBeVisible();
      await expect(trigger).toHaveAttribute('aria-expanded', 'true');
      await expect(card.locator('.avatar_overflow_row')).toHaveCount(3);
      await expectZeroAxeViolations(page);

      await page.keyboard.press('Escape');
      await expect(card).toHaveCount(0);
      await expect(trigger).toHaveAttribute('aria-expanded', 'false');

      // Verify shaped Badge fills its MD3 shape and centers its native m3e-badge
      await page.goto(
        `${baseUrl}/iframe.html?id=atoms-badge--expressive-shapes&viewMode=story&theme=solarized&mode=dark&globals=theme:solarized;colorMode:dark`
      );
      await expect(
        page.locator('[data-testid="badge-shape-circle"]')
      ).toBeVisible();
      for (const shape of ['circle', '7-sided-cookie', 'flower', 'heart']) {
        const badgeDelta = await assertCentered(
          page,
          [
            `[data-testid="badge-shape-${shape}"]`,
            `[data-testid="badge-shape-${shape}-native"]`,
          ],
          1.5
        );
        expect(badgeDelta.widthRatio).toBeCloseTo(1, 1);
        expect(badgeDelta.heightRatio).toBeCloseTo(1, 1);
      }
      await expectZeroAxeViolations(page);

      // Verify grid overflow card layout renders multiple items per row
      await page.goto(
        `${baseUrl}/iframe.html?id=organisms-avatarstack--grid-overflow-card&viewMode=story&theme=solarized&mode=dark&globals=theme:solarized;colorMode:dark`
      );
      const gridCard = page.locator('[data-testid="avatar-stack-card"]');
      await expect(gridCard).toBeVisible();
      await expect(gridCard).toHaveAttribute('data-layout', 'grid');
      const gridMetrics = await gridCard.evaluate((el) => {
        const list = el.querySelector('.avatar_overflow_list');
        const firstRow = el.querySelector('.avatar_overflow_row');
        return {
          display: list ? getComputedStyle(list).display : '',
          cardWidth: el.getBoundingClientRect().width,
          cellWidth: firstRow?.getBoundingClientRect().width ?? 999,
        };
      });
      expect(gridMetrics.display).toBe('grid');
      expect(gridMetrics.cardWidth).toBeLessThanOrEqual(220);
      expect(gridMetrics.cellWidth).toBeLessThanOrEqual(44);
      await expectZeroAxeViolations(page);
    } finally {
      server.close();
    }
  });
});
