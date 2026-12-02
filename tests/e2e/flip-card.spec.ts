import { resolve } from 'node:path';
import { expect, test } from '@playwright/test';
import { startStaticServer } from './static-server.ts';

test.describe('FlipCard Holographic Trading Card E2E Interactions', () => {
  test('syncs HoloDecorator layers, guards inner interactive elements, tilts on hover, and flips between independent front/back masks', async ({
    page,
  }) => {
    const { server, baseUrl } = await startStaticServer(
      resolve(process.cwd(), 'storybook-static')
    );

    try {
      await page.goto(
        `${baseUrl}/iframe.html?id=molecules-flipcard--holo-trading-card&viewMode=story&theme=solarized&mode=dark&globals=theme:solarized;colorMode:dark`
      );
      const card = page.locator('[data-testid="flip-card"]');
      await expect(card).toBeVisible();
      await expect(card).toHaveAttribute('data-flipped', 'false');

      const syncInfo = await page.evaluate(() => {
        const crest = document.querySelector(
          '[data-testid="card-holo-crest"]'
        ) as HTMLElement;
        const frontHolo = document.querySelector(
          '[data-testid="flip-card-front-holo"]'
        ) as HTMLElement;
        const backHolo = document.querySelector(
          '[data-testid="flip-card-back-holo"]'
        ) as HTMLElement;
        return {
          bgX: crest.style.getPropertyValue('--holo-bg-size-x'),
          frontMask:
            getComputedStyle(frontHolo).maskImage ||
            getComputedStyle(frontHolo).webkitMaskImage,
          backMask:
            getComputedStyle(backHolo).maskImage ||
            getComputedStyle(backHolo).webkitMaskImage,
        };
      });
      expect(syncInfo.bgX.endsWith('px')).toBe(true);
      expect(Number.parseFloat(syncInfo.bgX)).toBeGreaterThan(0);
      expect(syncInfo.frontMask).toContain('radial-gradient');
      expect(syncInfo.backMask).toContain('data:image/svg+xml');
      expect(syncInfo.frontMask).not.toBe(syncInfo.backMask);

      const box = await card.boundingBox();
      expect(box).not.toBeNull();
      if (!box) return;

      await page.mouse.move(
        box.x + box.width * 0.85,
        box.y + box.height * 0.15
      );
      await expect(card).toHaveAttribute('data-hovering', 'true');
      const tiltX = await card.evaluate((el: HTMLElement) =>
        el.style.getPropertyValue('--flip-card-rotate-x')
      );
      expect(tiltX).not.toBe('0.00deg');

      await page.locator('[data-testid="card-no-flip-action"]').click();
      await expect(card).toHaveAttribute('data-flipped', 'false');

      await page.mouse.click(box.x + box.width * 0.5, box.y + box.height * 0.5);
      await expect(card).toHaveAttribute('data-flipped', 'true');

      await page.mouse.move(2, 2);
      await expect(card).toHaveAttribute('data-hovering', 'false');
    } finally {
      server.close();
    }
  });
});
