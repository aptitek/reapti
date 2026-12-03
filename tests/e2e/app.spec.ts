import { createServer, type Server } from 'node:http';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import AxeBuilder from '@axe-core/playwright';
import { expect, type Page, test } from '@playwright/test';
import {
  getThemePaletteHexes,
  toThemeCssVariables,
} from '../../src/theme/theme-engine.ts';
import {
  THEME_MODES,
  THEME_NAMES,
  type ThemeMode,
  type ThemeName,
} from '../../src/tokens/md3.ts';

const MIME_TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
};

interface StorybookIndexEntry {
  readonly id: string;
  readonly type: string;
  readonly title: string;
  readonly name: string;
}

const THEME_MODE_COMBINATIONS: ReadonlyArray<{
  readonly theme: ThemeName;
  readonly mode: ThemeMode;
}> = THEME_NAMES.flatMap((theme) =>
  THEME_MODES.map((mode) => ({ theme, mode }))
);

function getAllStorybookStories(staticDir: string): StorybookIndexEntry[] {
  const indexJsonPath = resolve(staticDir, 'index.json');
  const raw = JSON.parse(readFileSync(indexJsonPath, 'utf-8')) as {
    readonly entries?: Readonly<Record<string, StorybookIndexEntry>>;
  };
  return Object.values(raw.entries ?? {}).filter(
    (entry) => entry.type === 'story'
  );
}

function resolveStaticFilePath(
  normalizedRoot: string,
  rawUrl: string = '/'
): string | null {
  const cleanUrl = rawUrl.split('?')[0] || '/';
  const relativeTarget = cleanUrl === '/' ? 'index.html' : cleanUrl.slice(1);
  const fullPath = resolve(normalizedRoot, relativeTarget);
  if (!fullPath.startsWith(`${normalizedRoot}${sep}`)) {
    return null;
  }
  return existsSync(fullPath) && statSync(fullPath).isFile() ? fullPath : null;
}

function startStaticServer(rootDir: string): Promise<{
  server: Server;
  baseUrl: string;
}> {
  const normalizedRoot = resolve(rootDir);
  return new Promise((resolvePromise) => {
    const server = createServer((req, res) => {
      const fullPath = resolveStaticFilePath(normalizedRoot, req.url);
      if (!fullPath) {
        res.writeHead(404);
        res.end('Not found');
        return;
      }
      const ext = extname(fullPath);
      void readFile(fullPath).then((content) => {
        res.writeHead(200, {
          'Content-Type': MIME_TYPES[ext] ?? 'application/octet-stream',
        });
        res.end(content);
      });
    });

    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      const port = typeof addr === 'object' && addr ? addr.port : 0;
      resolvePromise({ server, baseUrl: `http://127.0.0.1:${port}` });
    });
  });
}

const toHexByte = (n: number): string =>
  Math.max(0, Math.min(255, Math.round(n)))
    .toString(16)
    .padStart(2, '0');

function parseNumericChannels(nums: number[], scale: number): string | null {
  if (nums.length < 3 || (nums.length >= 4 && nums[3] === 0)) return null;
  return `#${toHexByte(nums[0] * scale)}${toHexByte(nums[1] * scale)}${toHexByte(nums[2] * scale)}`;
}

function parseComputedColorToHex(raw: string): string | null {
  const val = raw.trim().toLowerCase();
  if (!val || val === 'none' || val === 'transparent') return null;
  const nums = (val.match(/[\d.]+/g) ?? []).map(Number);
  if (val.startsWith('rgb')) return parseNumericChannels(nums, 1);
  if (val.startsWith('color(srgb')) return parseNumericChannels(nums, 255);
  return val;
}

function formatPaletteViolation(
  target: { readonly ctx: string; readonly tag: string },
  entry: readonly [string, string],
  allowedSet: ReadonlySet<string>
): string | null {
  const hex = parseComputedColorToHex(entry[1]);
  if (!hex || allowedSet.has(hex)) return null;
  const kind =
    hex === '#ffffff' || hex === '#000000'
      ? 'Forbidden pure white/black'
      : 'Non-theme color';
  return `${target.ctx} ${kind} ${hex} on <${target.tag}>.${entry[0]}`;
}

async function collectStoryElementColors(
  page: Page,
  target: { readonly theme: ThemeName; readonly mode: ThemeMode },
  themeVars: Readonly<Record<string, string>>
): Promise<Array<{ tag: string; entries: Array<[string, string]> }>> {
  return page.evaluate(
    ({ activeTheme, activeMode, vars }) => {
      document.documentElement.dataset.theme = activeTheme;
      document.documentElement.dataset.colorMode = activeMode;
      document.documentElement.style.setProperty('color-scheme', activeMode);
      for (const [k, v] of Object.entries(vars)) {
        document.documentElement.style.setProperty(k, v);
      }
      const collect = (root: ParentNode): Element[] =>
        Array.from(root.querySelectorAll('*')).flatMap((el) =>
          el.shadowRoot ? [el, ...collect(el.shadowRoot)] : [el]
        );
      const rootEl = document.querySelector('#storybook-root');
      const all = [
        document.documentElement,
        document.body,
        ...(rootEl ? collect(rootEl) : []),
      ];
      return all.map((el) => {
        const s = globalThis.getComputedStyle(el);
        const entries: Array<[string, string]> = [
          ['color', s.color],
          ['backgroundColor', s.backgroundColor],
        ];
        if (s.borderTopStyle !== 'none' && s.borderTopWidth !== '0px') {
          entries.push(['borderTopColor', s.borderTopColor]);
        }
        if (el instanceof SVGElement) {
          entries.push(['fill', s.fill], ['stroke', s.stroke]);
        }
        return { tag: el.tagName.toLowerCase(), entries };
      });
    },
    { activeTheme: target.theme, activeMode: target.mode, vars: themeVars }
  );
}

async function auditStoryPaletteAndContrast(
  page: Page,
  storyId: string,
  target: { readonly theme: ThemeName; readonly mode: ThemeMode }
): Promise<string[]> {
  const allowedSet = new Set(
    getThemePaletteHexes(target.theme).map((h) => h.toLowerCase())
  );
  const cssVars = toThemeCssVariables(target.theme, target.mode);
  const elements = await collectStoryElementColors(page, target, cssVars);
  const ctx = `[${storyId}][${target.theme}:${target.mode}]`;
  return elements.flatMap(({ tag, entries }) =>
    entries
      .map((entry) => formatPaletteViolation({ ctx, tag }, entry, allowedSet))
      .filter((msg): msg is string => Boolean(msg))
  );
}

async function readViewportHeight(page: Page): Promise<number> {
  return page
    .locator('[data-testid="item-grid-viewport"]')
    .evaluate((el) => el.getBoundingClientRect().height);
}

async function readHoverPillOpacity(page: Page): Promise<string> {
  return page
    .locator('[data-testid="pill-nav-rail-pill-courses"]')
    .evaluate((el) => getComputedStyle(el).opacity);
}

async function analyzeAccessibility(page: Page) {
  for (let attempt = 0; attempt < 5; attempt += 1) {
    try {
      return await new AxeBuilder({ page })
        .include('#storybook-root')
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze();
    } catch (error) {
      if (
        attempt === 4 ||
        !(error instanceof Error) ||
        !error.message.includes('Axe is already running')
      ) {
        throw error;
      }
      await page.waitForTimeout(150);
    }
  }
  return { violations: [] };
}

const RESPONSIVE_VIEWPORTS: ReadonlyArray<{
  readonly width: number;
  readonly height: number;
}> = [
  { width: 375, height: 812 },
  { width: 768, height: 1024 },
  { width: 1280, height: 800 },
];

const RESPONSIVE_COMPONENT_STORIES: readonly string[] = [
  'molecules-scheduleviews--week-grid',
  'molecules-scheduleviews--month-grid',
  'molecules-scheduleviews--day-grid',
  'organisms-schedulecalendar--weekly-timetable',
  'organisms-schedulecalendar--monthly-overview-french',
  'organisms-schedulecalendar--agenda-list-view',
  'molecules-digitalclock--time-12-hour-hours-selected',
  'molecules-digitalclock--period-start-end-french',
  'molecules-map3d--default-unfolding-3-d',
  'molecules-calendar--weekly-grid',
  'molecules-calendar--monthly-grid-french',
  'atoms-holdbutton--large-tonal-with-icons',
  'molecules-itemgrid--vertical-three-columns',
  'molecules-timeline--default-vertical',
];

async function readResponsiveMetrics(page: Page) {
  return page.evaluate(() => {
    const docOverflow =
      document.documentElement.scrollWidth - window.innerWidth;
    const heads = Array.from(document.querySelectorAll('.schedule_day_head'));
    const cols = Array.from(document.querySelectorAll('.schedule_col'));
    const headRows = new Set(
      heads.map((el) => Math.round(el.getBoundingClientRect().top))
    ).size;
    const headMisaligned = heads.some((head, idx) => {
      const col = cols[idx];
      if (!col) return true;
      const hr = head.getBoundingClientRect();
      const cr = col.getBoundingClientRect();
      return (
        Math.abs(hr.left - cr.left) > 2 || Math.abs(hr.width - cr.width) > 2
      );
    });
    const gridOverflow = Array.from(
      document.querySelectorAll(
        '.schedule_timegrid, .schedule_month_wrap, .schedule_toolbar'
      )
    ).some((el) => el.scrollWidth - el.clientWidth > 2);
    return {
      docOverflow,
      headCount: heads.length,
      headRows,
      headMisaligned,
      gridOverflow,
    };
  });
}

async function collectResponsiveViolations(
  page: Page,
  baseUrl: string,
  storyId: string
): Promise<string[]> {
  await page.goto(
    `${baseUrl}/iframe.html?id=${storyId}&viewMode=story&theme=solarized&mode=light`
  );
  await expect(page.locator('#storybook-root')).toBeAttached();
  const violations: string[] = [];
  for (const vp of RESPONSIVE_VIEWPORTS) {
    await page.setViewportSize(vp);
    const m = await readResponsiveMetrics(page);
    if (m.docOverflow > 2) {
      violations.push(`${storyId}@${vp.width}: docOverflow=${m.docOverflow}`);
    }
    if (m.gridOverflow) {
      violations.push(`${storyId}@${vp.width}: gridOverflow`);
    }
    if (m.headCount > 0 && (m.headRows !== 1 || m.headMisaligned)) {
      violations.push(
        `${storyId}@${vp.width}: headRows=${m.headRows} misaligned=${m.headMisaligned}`
      );
    }
  }
  return violations;
}

test.describe('Component Library Build & Storybook E2E WCAG 2.2 AA & Theme Palette Gates', () => {
  test('emits ESM library bundle, CSS stylesheet, and TypeScript declarations into dist/', () => {
    const distDir = resolve(process.cwd(), 'dist');
    expect(existsSync(resolve(distDir, 'index.js'))).toBe(true);
    expect(existsSync(resolve(distDir, 'style.css'))).toBe(true);
    expect(existsSync(resolve(distDir, 'index.d.ts'))).toBe(true);
  });

  test('verifies all Storybook stories across debug and solarized themes (light and dark modes) for WCAG 2.2 AA contrast and zero non-theme or pure white/black colors', async ({
    page,
  }) => {
    test.setTimeout(480_000);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const staticDir = resolve(process.cwd(), 'storybook-static');
    const stories = getAllStorybookStories(staticDir);
    expect(stories.length).toBeGreaterThanOrEqual(7);

    const { server, baseUrl } = await startStaticServer(staticDir);

    try {
      for (const story of stories) {
        for (const target of THEME_MODE_COMBINATIONS) {
          await page.goto(
            `${baseUrl}/iframe.html?id=${story.id}&viewMode=story&theme=${target.theme}&mode=${target.mode}&globals=theme:${target.theme};colorMode:${target.mode}`
          );
          await expect(page.locator('#storybook-root')).toBeAttached();

          const paletteViolations = await auditStoryPaletteAndContrast(
            page,
            story.id,
            target
          );
          expect(paletteViolations).toEqual([]);

          const axeResults = await analyzeAccessibility(page);
          expect(axeResults.violations).toEqual([]);
        }
      }
    } finally {
      server.close();
    }
  });

  test('verifies PillNavRail compact hover pills reveal on left and right rails', async ({
    page,
  }) => {
    const staticDir = resolve(process.cwd(), 'storybook-static');
    const { server, baseUrl } = await startStaticServer(staticDir);

    try {
      await page.goto(
        `${baseUrl}/iframe.html?id=molecules-pillnavrail--compact-hover-pills&viewMode=story&theme=solarized&mode=light`
      );
      const coursesEntry = page.locator(
        '[data-testid="pill-nav-rail-item-courses"]'
      );
      const coursesNavItem = coursesEntry.locator('m3e-nav-item');
      await expect(coursesNavItem).toHaveText('');
      const pill = page.locator('[data-testid="pill-nav-rail-pill-courses"]');
      await expect(pill).toHaveAttribute('role', 'tooltip');
      expect(await readHoverPillOpacity(page)).toBe('0');

      await coursesEntry.hover();
      await expect.poll(() => readHoverPillOpacity(page)).toBe('1');
      await expect(pill).toContainText('Courses');
      const railBox = await page
        .locator('[data-testid="pill-nav-rail"]')
        .boundingBox();
      const iconBox = await coursesNavItem.locator('m3e-icon').boundingBox();
      const pillBox = await pill.boundingBox();
      const labelBox = await pill.locator('> div').first().boundingBox();
      expect(railBox).not.toBeNull();
      expect(iconBox).not.toBeNull();
      expect(pillBox).not.toBeNull();
      expect(labelBox).not.toBeNull();
      if (railBox && iconBox && pillBox && labelBox) {
        expect(railBox.width).toBeLessThanOrEqual(96);
        expect(pillBox.x).toBeLessThanOrEqual(iconBox.x);
        expect(labelBox.x).toBeGreaterThanOrEqual(iconBox.x + iconBox.width);
        expect(
          Math.abs(
            pillBox.y + pillBox.height / 2 - (iconBox.y + iconBox.height / 2)
          )
        ).toBeLessThanOrEqual(1);
        expect(pillBox.x + pillBox.width).toBeGreaterThan(
          railBox.x + railBox.width
        );
      }

      await page.goto(
        `${baseUrl}/iframe.html?id=molecules-pillnavrail--expanded-rail&viewMode=story&theme=solarized&mode=light`
      );
      await expect(
        page.locator('[data-testid="pill-nav-rail"]')
      ).toHaveAttribute('data-mode', 'expanded');
      const expRailBox = await page
        .locator('[data-testid="pill-nav-rail"]')
        .boundingBox();
      const expHomeIcon = await page
        .locator('[data-testid="pill-nav-rail-item-home"] m3e-icon')
        .boundingBox();
      const expCoursesIcon = await page
        .locator('[data-testid="pill-nav-rail-item-courses"] m3e-icon')
        .boundingBox();
      expect(expRailBox).not.toBeNull();
      expect(expHomeIcon).not.toBeNull();
      expect(expCoursesIcon).not.toBeNull();
      if (expRailBox && expHomeIcon && expCoursesIcon) {
        expect(Math.abs(expHomeIcon.x - expCoursesIcon.x)).toBeLessThanOrEqual(
          2
        );
        expect(expHomeIcon.x - expRailBox.x).toBeLessThanOrEqual(48);
      }
      await expect(
        page.locator('[data-testid="pill-nav-rail-item-courses"] m3e-nav-item')
      ).toContainText('Courses');
      await expect(
        page.locator('[data-testid="pill-nav-rail-pill-courses"]')
      ).toHaveCount(0);

      await page.goto(
        `${baseUrl}/iframe.html?id=molecules-pillnavrail--right-side-rail&viewMode=story&theme=solarized&mode=dark`
      );
      await page.locator('[data-testid="pill-nav-rail-item-courses"]').hover();
      await expect.poll(() => readHoverPillOpacity(page)).toBe('1');
    } finally {
      server.close();
    }
  });

  test('verifies ItemGrid track restriction, expressive collapse, orientation switch, infinite scroll, and M3eLoadingIndicator skeletons', async ({
    page,
  }) => {
    const { server, baseUrl } = await startStaticServer(
      resolve(process.cwd(), 'storybook-static')
    );

    try {
      await page.goto(
        `${baseUrl}/iframe.html?id=molecules-itemgrid--vertical-three-columns&viewMode=story&theme=solarized&mode=light`
      );
      const grid = page.locator('[data-testid="item-grid"]');
      await expect(grid).toHaveAttribute('data-orientation', 'vertical');
      await expect(grid).toHaveAttribute('data-tracks', '3');
      const cols = await page
        .locator('.ig_grid')
        .evaluate(
          (el) => getComputedStyle(el).gridTemplateColumns.split(' ').length
        );
      expect(cols).toBe(3);

      await expect(page.locator('[data-testid="item-grid-count"]')).toHaveText(
        '9'
      );
      await page
        .locator('[data-testid="item-grid-load-more"]')
        .dispatchEvent('click');
      await expect(page.locator('[data-testid="item-grid-count"]')).toHaveText(
        '15'
      );

      await page.locator('[data-testid="item-grid-collapse-toggle"]').click();
      await expect(grid).toHaveAttribute('data-collapsed', 'true');
      await expect.poll(() => readViewportHeight(page)).toBeLessThanOrEqual(2);

      await page.locator('[data-testid="item-grid-collapse-toggle"]').click();
      await page
        .locator('[data-testid="item-grid-orientation-toggle"]')
        .click();
      await expect(grid).toHaveAttribute('data-orientation', 'horizontal');
      const rows = await page
        .locator('.ig_grid')
        .evaluate(
          (el) => getComputedStyle(el).gridTemplateRows.split(' ').length
        );
      expect(rows).toBe(3);

      await page.goto(
        `${baseUrl}/iframe.html?id=molecules-itemgrid--empty-skeleton-state&viewMode=story&theme=solarized&mode=dark`
      );
      await expect(
        page.locator('[data-testid="loading-skeleton"]')
      ).toHaveCount(6);
      await expect(page.locator('m3e-loading-indicator')).toHaveCount(6);
    } finally {
      server.close();
    }
  });

  test('verifies responsive layout and header alignment for ScheduleViews and relevant components across mobile, tablet, and desktop viewports', async ({
    page,
  }) => {
    test.setTimeout(120_000);
    const { server, baseUrl } = await startStaticServer(
      resolve(process.cwd(), 'storybook-static')
    );

    try {
      const violations: string[] = [];
      for (const storyId of RESPONSIVE_COMPONENT_STORIES) {
        violations.push(
          ...(await collectResponsiveViolations(page, baseUrl, storyId))
        );
      }
      expect(violations).toEqual([]);
    } finally {
      server.close();
    }
  });
});
