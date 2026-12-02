import { resolve } from 'node:path';
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { startStaticServer } from './static-server.ts';

test.describe('Card Tabletop Suite (CardHand, CardDeck, CardDropZone, CardGrid)', () => {
  test('supports accessible hand selection, smooth animations, deck draw, drop-zone placement, and zero axe violations', async ({
    page,
  }) => {
    const { server, baseUrl } = await startStaticServer(
      resolve(process.cwd(), 'storybook-static')
    );

    try {
      await page.goto(
        `${baseUrl}/iframe.html?id=molecules-carddropzone--full-tabletop-loop&viewMode=story&theme=solarized&mode=light`
      );

      const deck = page.locator('[data-testid="tabletop-deck"]');
      const zone = page.locator('[data-testid="tabletop-zone"]');
      const hand = page.locator('[data-testid="tabletop-hand"]');

      await expect(deck).toBeVisible();
      await expect(zone).toBeVisible();
      await expect(hand).toBeVisible();

      await expect(deck).toHaveAttribute('data-count', '1');
      await expect(hand).toHaveAttribute('data-count', '3');

      await deck.click();
      await expect(deck).toHaveAttribute('data-count', '0');
      await expect(hand).toHaveAttribute('data-count', '4');

      const firstCard = page.locator(
        '[data-testid="tabletop-hand-card-sol-1"]'
      );
      const secondCard = page.locator(
        '[data-testid="tabletop-hand-card-sol-2"]'
      );
      const transitionProp = await firstCard.evaluate(
        (el: HTMLElement) => getComputedStyle(el).transitionProperty
      );
      expect(transitionProp).toContain('transform');

      await firstCard.focus();
      await page.keyboard.press('ArrowRight');
      await expect(secondCard).toBeFocused();

      await page.keyboard.press('Enter');
      await expect(secondCard).toHaveAttribute('data-selected', 'true');
      await expect(zone).toHaveAttribute('data-status', 'active');

      await zone.click();
      await expect(hand).toHaveAttribute('data-count', '3');
      await expect(zone).toHaveAttribute('data-count', '1');
      await expect(zone).toHaveAttribute('data-status', 'occupied');

      const axe = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag22aa'])
        .analyze();
      expect(axe.violations).toEqual([]);
    } finally {
      server.close();
    }
  });

  test('toggles CardGrid fullscreen deck viewer and closes with Escape with zero axe violations', async ({
    page,
  }) => {
    const { server, baseUrl } = await startStaticServer(
      resolve(process.cwd(), 'storybook-static')
    );

    try {
      await page.goto(
        `${baseUrl}/iframe.html?id=molecules-cardgrid--inline-deck-grid&viewMode=story&theme=solarized&mode=dark`
      );

      const grid = page.locator('[data-testid="card-grid"]');
      const toggle = page.locator(
        '[data-testid="card-grid-fullscreen-toggle"]'
      );

      await expect(grid).toBeVisible();
      await expect(grid).toHaveAttribute('data-fullscreen', 'false');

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
