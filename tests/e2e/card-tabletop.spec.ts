import { resolve } from 'node:path';
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { startStaticServer } from './static-server.ts';

test.describe('Card Tabletop Suite (CardHand, CardDeck, CardDropZone, CardGrid)', () => {
  test('supports native FlipCard tilt, flipOnClick, hand keyboard selection, deck draw, drop-zone placement, and zero axe violations', async ({
    page,
  }) => {
    const { server, baseUrl } = await startStaticServer(
      resolve(process.cwd(), 'storybook-static')
    );

    try {
      await page.goto(
        `${baseUrl}/iframe.html?id=organisms-carddropzone--full-tabletop-loop&viewMode=story&theme=solarized&mode=light`
      );

      const deck = page.locator('[data-testid="tabletop-deck"]');
      const zone = page.locator('[data-testid="tabletop-zone"]');
      const hand = page.locator('[data-testid="tabletop-hand"]');

      await expect(deck).toBeVisible();
      await expect(zone).toBeVisible();
      await expect(hand).toBeVisible();

      await expect(deck).toHaveAttribute('data-count', '1');
      await expect(hand).toHaveAttribute('data-count', '3');

      const deckTop = page.locator('[data-testid="tabletop-deck-top"]');
      const deckTopStyle = await deckTop.evaluate((el: HTMLElement) => ({
        overflow: getComputedStyle(el).overflow,
        bg: getComputedStyle(el).backgroundColor,
      }));
      expect(deckTopStyle.overflow).toBe('visible');
      expect(deckTopStyle.bg).toBe('rgba(0, 0, 0, 0)');

      const placeholder = page.locator(
        '[data-testid="tabletop-zone-placeholder"]'
      );
      const phBox = await placeholder.boundingBox();
      expect(phBox).not.toBeNull();
      if (phBox) {
        expect(Math.abs(phBox.width / phBox.height - 5 / 7)).toBeLessThan(0.05);
      }

      await deck.click();
      await expect(deck).toHaveAttribute('data-count', '0');
      await expect(hand).toHaveAttribute('data-count', '4');
      const drawnCard = page.locator(
        '[data-testid="tabletop-hand-card-sol-4"]'
      );
      await expect(drawnCard).toHaveAttribute('data-sliding', 'false');

      const firstCard = page.locator(
        '[data-testid="tabletop-hand-card-sol-1"]'
      );
      const secondCard = page.locator(
        '[data-testid="tabletop-hand-card-sol-2"]'
      );
      const secondFlip = page.locator(
        '[data-testid="tabletop-hand-flip-sol-2"]'
      );

      const transitionProp = await firstCard.evaluate(
        (el: HTMLElement) => getComputedStyle(el).transitionProperty
      );
      expect(transitionProp).toContain('transform');

      const flipBox = await secondFlip.boundingBox();
      expect(flipBox).not.toBeNull();
      if (flipBox) {
        await page.mouse.move(
          flipBox.x + flipBox.width * 0.35,
          flipBox.y + flipBox.height * 0.25
        );
        await expect(secondFlip).toHaveAttribute('data-hovering', 'true');
        const tiltX = await secondFlip.evaluate((el: HTMLElement) =>
          el.style.getPropertyValue('--flip-card-rotate-x')
        );
        expect(tiltX).not.toBe('0.00deg');
      }

      await firstCard.focus();
      await page.keyboard.press('ArrowRight');
      await expect(secondCard).toBeFocused();

      await expect(secondFlip).toHaveAttribute('data-flipped', 'false');
      await page.keyboard.press('Enter');
      await expect(secondCard).toHaveAttribute('data-selected', 'true');
      await expect(secondFlip).toHaveAttribute('data-flipped', 'true');
      await expect(zone).toHaveAttribute('data-status', 'active');

      await zone.click();
      await expect(hand).toHaveAttribute('data-count', '3');
      await expect(zone).toHaveAttribute('data-count', '1');
      await expect(zone).toHaveAttribute('data-status', 'occupied');

      const dragBox = await firstCard.boundingBox();
      const zoneBox = await zone.boundingBox();
      expect(dragBox).not.toBeNull();
      expect(zoneBox).not.toBeNull();
      if (dragBox && zoneBox) {
        const startX = dragBox.x + dragBox.width / 2;
        const startY = dragBox.y + dragBox.height / 2;
        const endX = zoneBox.x + zoneBox.width / 2;
        const endY = zoneBox.y + zoneBox.height / 2;
        await page.mouse.move(startX, startY);
        await page.mouse.down();
        await page.mouse.move(endX, endY, { steps: 8 });
        await expect(firstCard).toHaveAttribute('data-dragging', 'true');
        const dragX = await firstCard.evaluate((el: HTMLElement) =>
          el.style.getPropertyValue('--ch-drag-x')
        );
        expect(dragX).not.toBe('');
        await expect(zone).toHaveAttribute('data-status', 'valid');
        await page.mouse.up();
        await expect(hand).toHaveAttribute('data-count', '2');
        await expect(zone).toHaveAttribute('data-count', '2');
      }

      const axe = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag22aa'])
        .analyze();
      expect(axe.violations).toEqual([]);
    } finally {
      server.close();
    }
  });

  test('toggles CardGrid fullscreen deck viewer, flips cards on click with active tilt, and closes with Escape', async ({
    page,
  }) => {
    const { server, baseUrl } = await startStaticServer(
      resolve(process.cwd(), 'storybook-static')
    );

    try {
      await page.goto(
        `${baseUrl}/iframe.html?id=organisms-cardgrid--inline-deck-grid&viewMode=story&theme=solarized&mode=dark`
      );

      const grid = page.locator('[data-testid="card-grid"]');
      const toggle = page.locator(
        '[data-testid="card-grid-fullscreen-toggle"]'
      );
      const firstCell = page.locator('[data-testid="card-grid-card-deck-01"]');
      const firstFlip = page.locator('[data-testid="card-grid-flip-deck-01"]');

      await expect(grid).toBeVisible();
      await expect(grid).toHaveAttribute('data-fullscreen', 'false');

      await expect(firstFlip).toHaveAttribute('data-flipped', 'false');
      await firstCell.click();
      await expect(firstFlip).toHaveAttribute('data-flipped', 'true');

      await toggle.click();
      await expect(grid).toHaveAttribute('data-fullscreen', 'true');
      await expect(grid).toHaveAttribute('role', 'dialog');

      const viewport = page.viewportSize();
      expect(viewport).not.toBeNull();
      if (viewport) {
        await expect
          .poll(async () => Math.round((await grid.boundingBox())?.width ?? 0))
          .toBe(viewport.width);
        await expect
          .poll(async () => Math.round((await grid.boundingBox())?.height ?? 0))
          .toBe(viewport.height);
      }

      const axe = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag22aa'])
        .analyze();
      expect(axe.violations).toEqual([]);

      await page.locator('[data-testid="card-grid-list"]').focus();
      await page.keyboard.press('Escape');
      await expect(grid).toHaveAttribute('data-fullscreen', 'false');
    } finally {
      server.close();
    }
  });
});
