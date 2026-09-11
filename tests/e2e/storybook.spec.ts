import { test, expect } from '@playwright/test';

test.describe('Storybook UI Smoke Tests', () => {
  test('Storybook manager loads successfully', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle(/Storybook/i);
  });
});
