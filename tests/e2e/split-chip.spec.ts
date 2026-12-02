import { resolve } from 'node:path';
import AxeBuilder from '@axe-core/playwright';
import { expect, type Page, test } from '@playwright/test';
import { startStaticServer } from './static-server.ts';

const RESPONSIVE_VIEWPORTS = [
  { width: 375, height: 812 },
  { width: 768, height: 1024 },
  { width: 1280, height: 800 },
] as const;

async function readSegmentGeometry(page: Page, selector: string) {
  return page.locator(selector).evaluate((el) => {
    const s = getComputedStyle(el);
    const rect = el.getBoundingClientRect();
    return {
      width: rect.width,
      height: rect.height,
      left: rect.left,
      right: rect.right,
      top: rect.top,
      bg: s.backgroundColor,
      color: s.color,
      tl: Number.parseFloat(s.borderTopLeftRadius),
      tr: Number.parseFloat(s.borderTopRightRadius),
      bl: Number.parseFloat(s.borderBottomLeftRadius),
      br: Number.parseFloat(s.borderBottomRightRadius),
    };
  });
}

async function readResponsiveChipMetrics(page: Page) {
  return page.evaluate(() => {
    const el = document.querySelector('[data-testid="split-chip"]');
    const segs = Array.from(document.querySelectorAll('.split_chip_segment'));
    const rows = new Set(
      segs.map((s) => Math.round(s.getBoundingClientRect().top))
    ).size;
    return {
      docOverflow: document.documentElement.scrollWidth - window.innerWidth,
      chipExceedsViewport:
        (el?.getBoundingClientRect().width ?? 0) > window.innerWidth + 1,
      rows,
    };
  });
}

async function readChevronSegments(page: Page) {
  return page.evaluate(() => {
    const segs = Array.from(document.querySelectorAll('.split_chip_segment'));
    return segs.map((el) => {
      const s = getComputedStyle(el);
      const before = getComputedStyle(el, '::before');
      const rect = el.getBoundingClientRect();
      const labelRect = el
        .querySelector('.split_chip_label')
        ?.getBoundingClientRect();
      return {
        position: el.getAttribute('data-position'),
        clipPath: s.clipPath,
        beforeClipPath: before.clipPath,
        tl: Number.parseFloat(s.borderTopLeftRadius),
        bl: Number.parseFloat(s.borderBottomLeftRadius),
        left: rect.left,
        right: rect.right,
        height: rect.height,
        labelLeft: labelRect?.left ?? 0,
        labelRight: labelRect?.right ?? 0,
      };
    });
  });
}

async function expectZeroSplitChipAxeViolations(page: Page) {
  const axeResults = await new AxeBuilder({ page })
    .include('#storybook-root')
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(axeResults.violations).toEqual([]);
}

test.describe('SplitChip MD3 Visual, Geometry & Responsive E2E Verification', () => {
  test('verifies M3E pill gap geometry, non-zero inner radii on start/end segments, distinct tones, and link semantics', async ({
    page,
  }) => {
    const { server, baseUrl } = await startStaticServer(
      resolve(process.cwd(), 'storybook-static')
    );

    try {
      await page.goto(
        `${baseUrl}/iframe.html?id=molecules-splitchip--arbitrary-five-segments&viewMode=story&theme=solarized&mode=dark&globals=theme:solarized;colorMode:dark`
      );
      const chip = page.locator('[data-testid="split-chip"]');
      await expect(chip).toBeVisible();
      await expect(chip).toHaveAttribute('role', 'group');
      await expect(chip).toHaveAttribute('data-count', '5');

      // Zero buttons — strictly non-button segments & semantic link
      await expect(chip.locator('button')).toHaveCount(0);
      await expect(chip.locator('[role="button"]')).toHaveCount(0);
      await expect(chip.locator('[aria-pressed]')).toHaveCount(0);

      const first = await readSegmentGeometry(
        page,
        '[data-testid="split-chip-segment-env"]'
      );
      const middle = await readSegmentGeometry(
        page,
        '[data-testid="split-chip-segment-region"]'
      );
      const last = await readSegmentGeometry(
        page,
        '[data-testid="split-chip-segment-logs"]'
      );

      // MD3 standard chip height (32px) and exact 2px M3E connected gap
      expect(first.height).toBeCloseTo(32, 0);
      expect(middle.height).toBeCloseTo(32, 0);
      expect(last.height).toBeCloseTo(32, 0);
      expect(middle.left - first.right).toBeCloseTo(2, 0);

      // Outer corners = half height (16px semicircle), inner corners = 4px (NEVER clamped to 0!)
      expect(first.tl).toBeCloseTo(16, 0);
      expect(first.bl).toBeCloseTo(16, 0);
      expect(first.tr).toBeCloseTo(4, 0);
      expect(first.br).toBeCloseTo(4, 0);
      expect(middle.tl).toBeCloseTo(4, 0);
      expect(middle.tr).toBeCloseTo(4, 0);
      expect(last.tl).toBeCloseTo(4, 0);
      expect(last.bl).toBeCloseTo(4, 0);
      expect(last.tr).toBeCloseTo(16, 0);
      expect(last.br).toBeCloseTo(16, 0);

      // Distinct per-segment semantic colors (backgrounds & icon accents)
      const infoSeg = await readSegmentGeometry(
        page,
        '[data-testid="split-chip-segment-latency"]'
      );
      expect(first.bg).not.toBe(middle.bg);
      expect(first.bg).not.toBe(infoSeg.bg);
      const middleIconColor = await page
        .locator('[data-testid="split-chip-segment-region"] .split_chip_icon')
        .evaluate((el) => getComputedStyle(el).color);
      const lastIconColor = await page
        .locator('[data-testid="split-chip-segment-logs"] .split_chip_icon')
        .evaluate((el) => getComputedStyle(el).color);
      expect(middleIconColor).not.toBe(lastIconColor);

      // Link segment is a native <a> with safe rel and expressive hover morphing
      const link = chip.locator('a.split_chip_link');
      await expect(link).toHaveCount(1);
      await expect(link).toHaveAttribute('href', '#logs');
      await expect(link).toHaveAttribute('target', '_blank');
      await expect(link).toHaveAttribute('rel', 'noopener noreferrer');

      await page.locator('[data-testid="split-chip-segment-logs"]').hover();
      await expect
        .poll(async () => {
          const hovered = await readSegmentGeometry(
            page,
            '[data-testid="split-chip-segment-logs"]'
          );
          return Math.round(hovered.tl);
        })
        .toBe(8);

      await expectZeroSplitChipAxeViolations(page);
    } finally {
      server.close();
    }
  });

  test('verifies chip divider geometry, 8px outer radius, 1px inset dividers, and responsive layouts across viewports', async ({
    page,
  }) => {
    const { server, baseUrl } = await startStaticServer(
      resolve(process.cwd(), 'storybook-static')
    );

    try {
      await page.goto(
        `${baseUrl}/iframe.html?id=molecules-splitchip--chip-divider-outlined&viewMode=story&theme=solarized&mode=light&globals=theme:solarized;colorMode:light`
      );
      const chip = page.locator('[data-testid="split-chip"]');
      await expect(chip).toBeVisible();

      const dividers = chip.locator('.split_chip_divider');
      await expect(dividers).toHaveCount(2);
      const dividerWidth = await dividers
        .first()
        .evaluate((el) => el.getBoundingClientRect().width);
      expect(dividerWidth).toBeCloseTo(1, 0);

      const outerRadius = await chip.evaluate((el) =>
        Number.parseFloat(getComputedStyle(el).borderTopLeftRadius)
      );
      expect(outerRadius).toBeCloseTo(8, 0);

      // Responsive verification on mobile (375px), tablet (768px), desktop (1280px)
      for (const storyId of [
        'molecules-splitchip--arbitrary-five-segments',
        'molecules-splitchip--chip-divider-outlined',
        'molecules-splitchip--elevated-divider-large',
        'molecules-splitchip--chevron-tonal-pipeline',
        'molecules-splitchip--chevron-outlined-steps',
        'molecules-splitchip--chevron-filled-large',
      ]) {
        await page.goto(
          `${baseUrl}/iframe.html?id=${storyId}&viewMode=story&theme=solarized&mode=light`
        );
        await expect(page.locator('[data-testid="split-chip"]')).toBeVisible();

        for (const vp of RESPONSIVE_VIEWPORTS) {
          await page.setViewportSize(vp);
          const metrics = await readResponsiveChipMetrics(page);
          expect(metrics.docOverflow).toBeLessThanOrEqual(2);
          expect(metrics.chipExceedsViewport).toBe(false);
          expect(vp.width >= 768 ? metrics.rows : 1).toBe(1);
        }
      }
    } finally {
      server.close();
    }
  });

  test('verifies rounded chevron geometry, interlocking overlap, safe content clearance, outlined mask, and WCAG 2.2 AA', async ({
    page,
  }) => {
    const { server, baseUrl } = await startStaticServer(
      resolve(process.cwd(), 'storybook-static')
    );

    try {
      await page.goto(
        `${baseUrl}/iframe.html?id=molecules-splitchip--chevron-outlined-steps&viewMode=story&theme=solarized&mode=dark&globals=theme:solarized;colorMode:dark`
      );
      const chip = page.locator('[data-testid="split-chip"]');
      await expect(chip).toBeVisible();
      await expect(chip).toHaveAttribute('data-shape', 'chevron');
      await expect(chip).toHaveAttribute('data-variant', 'outlined');
      await expect(chip.locator('button')).toHaveCount(0);

      const segMetrics = await readChevronSegments(page);

      expect(segMetrics).toHaveLength(3);
      const [first, middle, last] = segMetrics;

      // Smoothly rounded CSS shape() clip-path on segments and ::before outline mask
      for (const seg of segMetrics) {
        expect(seg.height).toBeCloseTo(32, 0);
        expect(seg.clipPath.startsWith('shape(')).toBe(true);
        expect(seg.beforeClipPath.startsWith('shape(')).toBe(true);
        expect(seg.labelRight).toBeLessThanOrEqual(seg.right - 10);
      }

      // Rounded outer-left on start; interlocking negative overlap (~7px = 10px depth - 3px gap)
      expect(first.tl).toBeCloseTo(8, 0);
      expect(first.bl).toBeCloseTo(8, 0);
      expect(middle.tl).toBe(0);
      expect(last.tl).toBe(0);
      expect(first.right - middle.left).toBeCloseTo(7, 0);
      expect(middle.right - last.left).toBeCloseTo(7, 0);
      expect(middle.labelLeft).toBeGreaterThanOrEqual(middle.left + 10);
      expect(last.labelLeft).toBeGreaterThanOrEqual(last.left + 10);

      // Divider element is hidden in chevron divider mode
      await page.goto(
        `${baseUrl}/iframe.html?id=molecules-splitchip--chevron-filled-large&viewMode=story&theme=solarized&mode=light&globals=theme:solarized;colorMode:light`
      );
      await expect(chip).toBeVisible();
      const dividerDisplay = await chip
        .locator('.split_chip_divider')
        .first()
        .evaluate((el) => getComputedStyle(el).display);
      expect(dividerDisplay).toBe('none');

      await expectZeroSplitChipAxeViolations(page);
    } finally {
      server.close();
    }
  });
});
