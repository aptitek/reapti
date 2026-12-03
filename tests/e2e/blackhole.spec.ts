import { resolve } from 'node:path';
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { startStaticServer } from './static-server.ts';

test.describe('BlackHole Atom & FlipCard Cosmic Back Visuals', () => {
  test('renders BlackHole atom with full 360-degree accretion arcs around the event horizon', async ({
    page,
  }) => {
    const { server, baseUrl } = await startStaticServer(
      resolve(process.cwd(), 'storybook-static')
    );

    try {
      await page.goto(
        `${baseUrl}/iframe.html?id=atoms-blackhole--static-snapshot&viewMode=story&theme=solarized&mode=dark&globals=theme:solarized;colorMode:dark`
      );
      const root = page.locator('[data-testid="blackhole"]');
      const canvas = page.locator('[data-testid="blackhole-canvas"]');
      await expect(root).toBeVisible();
      await expect(canvas).toBeVisible();
      await expect(root).toHaveAttribute('data-blackhole', 'true');

      const probe = await page.evaluate(() => {
        const el = document.querySelector(
          '[data-testid="blackhole-canvas"]'
        ) as HTMLCanvasElement;
        const ctx = el.getContext('2d');
        if (!ctx) return null;
        const w = el.width;
        const h = el.height;
        const cx = Math.floor(w / 2);
        const cy = Math.floor(h / 2);
        const sample = (x: number, y: number) => {
          const d = ctx.getImageData(x, y, 1, 1).data;
          return [d[0], d[1], d[2], d[3]] as const;
        };
        const ringMaxLuminance = (opt: {
          readonly startAngle: number;
          readonly endAngle: number;
          readonly rMin: number;
          readonly rMax: number;
        }) => {
          let maxLum = 0;
          for (let r = opt.rMin; r <= opt.rMax; r += 2) {
            for (let a = opt.startAngle; a <= opt.endAngle; a += 0.1) {
              const px = Math.round(cx + Math.cos(a) * r);
              const py = Math.round(cy + Math.sin(a) * r);
              const [red, green, blue] = sample(px, py);
              const lum = (red ?? 0) + (green ?? 0) + (blue ?? 0);
              if (lum > maxLum) maxLum = lum;
            }
          }
          return maxLum;
        };
        return {
          width: w,
          height: h,
          center: sample(cx, cy),
          upperArcLum: ringMaxLuminance({
            startAngle: Math.PI * 1.1,
            endAngle: Math.PI * 1.9,
            rMin: Math.floor(w * 0.18),
            rMax: Math.floor(w * 0.42),
          }),
          lowerArcLum: ringMaxLuminance({
            startAngle: 0.1,
            endAngle: Math.PI * 0.9,
            rMin: Math.floor(w * 0.18),
            rMax: Math.floor(w * 0.42),
          }),
          leftArcLum: ringMaxLuminance({
            startAngle: Math.PI * 0.75,
            endAngle: Math.PI * 1.25,
            rMin: Math.floor(w * 0.2),
            rMax: Math.floor(w * 0.42),
          }),
          rightArcLum: ringMaxLuminance({
            startAngle: -Math.PI * 0.25,
            endAngle: Math.PI * 0.25,
            rMin: Math.floor(w * 0.2),
            rMax: Math.floor(w * 0.42),
          }),
        };
      });

      expect(probe).not.toBeNull();
      if (!probe) return;
      expect(probe.width).toBeGreaterThan(200);
      expect(probe.height).toBeGreaterThan(200);
      expect(probe.center[3]).toBe(255);
      expect(probe.upperArcLum).toBeGreaterThan(120);
      expect(probe.lowerArcLum).toBeGreaterThan(120);
      expect(probe.leftArcLum).toBeGreaterThan(150);
      expect(probe.rightArcLum).toBeGreaterThan(150);

      await page.screenshot({
        path: resolve(process.cwd(), 'test-results/blackhole-atom.png'),
      });
    } finally {
      server.close();
    }
  });

  test('renders FlipCard with size, aspectRatio, finish, and BlackHole back with zero axe violations', async ({
    page,
  }) => {
    const { server, baseUrl } = await startStaticServer(
      resolve(process.cwd(), 'storybook-static')
    );

    try {
      await page.goto(
        `${baseUrl}/iframe.html?id=molecules-flipcard--black-hole-card-back&viewMode=story&theme=solarized&mode=dark&globals=theme:solarized;colorMode:dark`
      );
      const card = page.locator('[data-testid="flip-card"]');
      await expect(card).toBeVisible();
      await expect(card).toHaveAttribute('data-size', 'full');
      await expect(card).toHaveAttribute('data-finish', 'cosmic');
      await expect(card).toHaveAttribute('data-flipped', 'true');
      await expect(
        page.locator('[data-testid="flip-card-back-filigree"]')
      ).toBeVisible();
      await expect(
        page.locator('[data-testid="flip-card-back-holo"]')
      ).toBeVisible();
      await expect(page.locator('[data-testid="blackhole"]')).toBeVisible();

      const box = await card.boundingBox();
      expect(box).not.toBeNull();
      if (box) {
        expect(Math.abs(box.width / box.height - 5 / 7)).toBeLessThan(0.05);
      }

      await page.screenshot({
        path: resolve(process.cwd(), 'test-results/flip-card-blackhole.png'),
      });

      const axe = await new AxeBuilder({ page })
        .include('[data-testid="flip-card"]')
        .analyze();
      expect(axe.violations).toEqual([]);
    } finally {
      server.close();
    }
  });
});
