import { resolve } from 'node:path';
import AxeBuilder from '@axe-core/playwright';
import { expect, type Page, test } from '@playwright/test';
import { startStaticServer } from './static-server.ts';

function storyUrl(baseUrl: string, id: string, mode: 'light' | 'dark'): string {
  return `${baseUrl}/iframe.html?id=${id}&viewMode=story&theme=solarized&mode=${mode}&globals=theme:solarized;colorMode:${mode}`;
}

async function assertGaugeA11y(page: Page, retries = 5): Promise<void> {
  try {
    const report = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .include('#storybook-root')
      .analyze();
    expect(report.violations).toStrictEqual([]);
  } catch (err) {
    const isBusy =
      err instanceof Error && err.message.includes('Axe is already running');
    if (!isBusy || retries <= 0) throw err;
    await page.waitForTimeout(150);
    await assertGaugeA11y(page, retries - 1);
  }
}

test.describe('Caelestia MD3 Expressive Gauges Visual & WCAG 2.2 AA E2E', () => {
  test('renders WaveGauge lock strip, thermal alert morph, and animated dual SVG waves', async ({
    page,
  }) => {
    const { server, baseUrl } = await startStaticServer(
      resolve(process.cwd(), 'storybook-static')
    );

    try {
      await page.goto(
        storyUrl(baseUrl, 'atoms-wavegauge--caelestia-lock-strip', 'dark')
      );
      const cpu = page.locator('[data-testid="lock-cpu"]');
      await expect(cpu).toBeVisible();
      await expect(cpu).toHaveAttribute('role', 'meter');
      await expect(cpu).toHaveAttribute('aria-valuenow', '64');
      await expect(cpu).toHaveAttribute('data-shape', 'pentagon');
      await expect(page.locator('[data-testid="lock-ram"]')).toHaveAttribute(
        'data-shape',
        'slanted'
      );
      await expect(page.locator('[data-testid="lock-disk"]')).toHaveAttribute(
        'data-shape',
        'gem'
      );

      const waveAnim = await page
        .locator('[data-testid="lock-cpu-wave-front"]')
        .evaluate((el) => getComputedStyle(el).animationName);
      expect(waveAnim).toBe('gauge_wave_drift');
      await assertGaugeA11y(page);

      await page.goto(
        storyUrl(baseUrl, 'atoms-wavegauge--thermal-alert-morph', 'light')
      );
      const gpu = page.locator('[data-testid="wave-gauge"]');
      await expect(gpu).toHaveAttribute('data-shape', 'soft-burst');
      await expect(
        page.locator('[data-testid="wave-gauge-badge"]')
      ).toHaveAttribute('data-alert', 'true');
      await assertGaugeA11y(page);
    } finally {
      server.close();
    }
  });

  test('renders ArcGauge, TankGauge, LinearGauge, and ScrollingHistogram with WCAG 2.2 AA', async ({
    page,
  }) => {
    const { server, baseUrl } = await startStaticServer(
      resolve(process.cwd(), 'storybook-static')
    );

    try {
      await page.goto(
        storyUrl(baseUrl, 'atoms-arcgauge--dashboard-arc-row', 'dark')
      );
      await expect(page.locator('[data-testid="arc-memory"]')).toBeVisible();
      await expect(page.locator('[data-testid="arc-wavy"]')).toHaveAttribute(
        'data-wavy',
        'true'
      );
      await assertGaugeA11y(page);

      await page.goto(
        storyUrl(baseUrl, 'atoms-tankgauge--tank-comparison', 'dark')
      );
      const tank = page.locator('[data-testid="tank-charging"]');
      await expect(tank).toBeVisible();
      await expect(tank).toHaveAttribute('data-active', 'true');
      const fillClip = await page
        .locator('[data-testid="tank-charging-fill"]')
        .evaluate((el) => getComputedStyle(el).clipPath);
      expect(fillClip).toContain('inset(');
      await assertGaugeA11y(page);

      await page.goto(
        storyUrl(baseUrl, 'atoms-lineargauge--linear-stack', 'light')
      );
      await expect(page.locator('[data-testid="linear-gpu"]')).toHaveAttribute(
        'data-wavy',
        'true'
      );
      await assertGaugeA11y(page);

      await page.goto(
        storyUrl(
          baseUrl,
          'atoms-scrollinghistogram--network-dual-series',
          'dark'
        )
      );
      const hist = page.locator('[data-testid="scrolling-histogram"]');
      await expect(hist).toBeVisible();
      await expect(hist.locator('.scrolling_histogram_line')).toHaveCount(2);
      await expect(hist.locator('.scrolling_histogram_live_dot')).toHaveCount(
        2
      );
      await assertGaugeA11y(page);

      await page.goto(
        storyUrl(
          baseUrl,
          'atoms-scrollinghistogram--scrolling-bars-mode',
          'light'
        )
      );
      const bars = page.locator('[data-testid="histogram-bars"]');
      await expect(bars).toHaveAttribute('data-mode', 'bars');
      await expect(bars.locator('.scrolling_histogram_bar')).toHaveCount(18);
      await assertGaugeA11y(page);
    } finally {
      server.close();
    }
  });
});
