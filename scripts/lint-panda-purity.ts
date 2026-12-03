#!/usr/bin/env node
/**
 * Panda CSS Architectural Fortress Validator
 *
 * Enforces that all new and refactored UI styles use Panda CSS (`cva`, `sva`,
 * `styled-system/recipes`, `styled-system/jsx`) rather than raw `src/styles/*.css` files:
 * 1. Monotonic sunset ratchet on `src/styles/*.css`: forbids adding new raw CSS files
 *    and requires removing entries as soon as legacy CSS files are migrated/deleted.
 * 2. Zero Storybook-only selectors (`*_story_*`, `*-story-*`) in production CSS.
 * 3. Zero direct `.css` imports inside `src/components/**` production modules.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';

export const LEGACY_RAW_CSS_SUNSET: ReadonlySet<string> = new Set([
  'accordion.css',
  'analog-clock.css',
  'animation-decorator.css',
  'avatar.css',
  'calendar.css',
  'card-deck.css',
  'card-drop-zone.css',
  'card-grid.css',
  'card-hand.css',
  'commute-animation-decorator.css',
  'confetti.css',
  'digital-clock.css',
  'editable-image.css',
  'editable-text-field.css',
  'flip-card.css',
  'galaxy.css',
  'gauges.css',
  'hold-button.css',
  'holo-decorator.css',
  'item-grid.css',
  'language-animation-decorator.css',
  'loading-skeleton.css',
  'map.css',
  'map-pin.css',
  'paper-fold.css',
  'schedule-calendar.css',
  'security-animation-decorator.css',
  'split-chip.css',
  'switch.css',
  'theme.css',
  'time-animation-decorator.css',
  'timeline.css',
  'vertical-app-bar.css',
]);

const STORY_SELECTOR_RE = /\.[a-z0-9_-]*story[a-z0-9_-]*/gi;
const CSS_IMPORT_EXT_RE = /\.css['"]/;

export function validateRawCssSunset(
  actualFiles: readonly string[],
  allowlist: ReadonlySet<string> = LEGACY_RAW_CSS_SUNSET
): string[] {
  const errors: string[] = [];
  const actualSet = new Set(actualFiles);

  for (const file of actualFiles) {
    if (!allowlist.has(file)) {
      errors.push(
        `❌ [Panda CSS Fortress] New raw stylesheet 'src/styles/${file}' is forbidden. Use Panda CSS recipes (cva/sva in src/tokens/md3.ts or component files) instead.`
      );
    }
  }

  for (const legacy of allowlist) {
    if (!actualSet.has(legacy)) {
      errors.push(
        `❌ [Panda CSS Fortress] Sunset entry '${legacy}' no longer exists on disk. Remove it from LEGACY_RAW_CSS_SUNSET to lock in the migration progress.`
      );
    }
  }

  return errors;
}

export function validateProductionCssContent(
  content: string,
  filePath: string
): string[] {
  const errors: string[] = [];
  const matches = content.match(STORY_SELECTOR_RE);
  if (matches) {
    for (const selector of new Set(matches)) {
      errors.push(
        `❌ [Panda CSS Fortress] Storybook-only selector '${selector}' leaked into production stylesheet '${filePath}'. Style stories with Panda CSS primitives inside *.stories.tsx.`
      );
    }
  }
  return errors;
}

export function validateComponentCssImports(
  content: string,
  filePath: string
): string[] {
  const errors: string[] = [];
  for (const rawLine of content.split('\n')) {
    const trimmed = rawLine.trim();
    if (trimmed.startsWith('import ') && CSS_IMPORT_EXT_RE.test(trimmed)) {
      errors.push(
        `❌ [Panda CSS Fortress] Direct CSS import detected in '${filePath}' ("${trimmed}"). Use Panda CSS recipes instead.`
      );
    }
  }
  return errors;
}

function listFilesMatching(dir: string, pattern: RegExp): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { recursive: true })
    .filter((entry): entry is string => typeof entry === 'string')
    .filter((entry) => pattern.test(entry))
    .map((entry) => join(dir, entry));
}

export function validatePandaPurity(rootDir: string = process.cwd()): {
  readonly errors: string[];
  readonly legacyCssCount: number;
} {
  const stylesDir = resolve(rootDir, 'src/styles');
  const styleFiles = existsSync(stylesDir)
    ? readdirSync(stylesDir)
        .filter((f) => f.endsWith('.css'))
        .sort()
    : [];

  const errors: string[] = [...validateRawCssSunset(styleFiles)];

  const cssFiles = [
    ...styleFiles.map((f) => join(stylesDir, f)),
    ...listFilesMatching(resolve(rootDir, 'src/tokens'), /\.css$/),
  ];

  for (const cssPath of cssFiles) {
    const rel = relative(rootDir, cssPath).replaceAll('\\', '/');
    errors.push(
      ...validateProductionCssContent(readFileSync(cssPath, 'utf-8'), rel)
    );
  }

  const componentFiles = listFilesMatching(
    resolve(rootDir, 'src/components'),
    /(?<!\.stories)\.(?:ts|tsx)$/
  );
  for (const compPath of componentFiles) {
    const rel = relative(rootDir, compPath).replaceAll('\\', '/');
    errors.push(
      ...validateComponentCssImports(readFileSync(compPath, 'utf-8'), rel)
    );
  }

  return { errors, legacyCssCount: styleFiles.length };
}

function runCli(): void {
  const { errors, legacyCssCount } = validatePandaPurity();
  if (errors.length > 0) {
    for (const err of errors) console.error(err);
    console.error(
      `\nFatal: ${errors.length} Panda CSS fortress violation(s) detected.`
    );
    process.exit(1);
  }
  console.log(
    `✅ Panda CSS fortress verified (legacy CSS sunset count: ${legacyCssCount}).`
  );
}

if (
  process.argv[1] &&
  resolve(process.argv[1]) === resolve(import.meta.filename)
) {
  runCli();
}
