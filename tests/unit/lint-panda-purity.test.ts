import { describe, expect, it } from 'vitest';
import {
  LEGACY_RAW_CSS_SUNSET,
  validateComponentCssImports,
  validatePandaPurity,
  validateProductionCssContent,
  validateRawCssSunset,
} from '../../scripts/lint-panda-purity.ts';

describe('Panda CSS Fortress Validator', () => {
  it('accepts when actual raw CSS files match the sunset allowlist exactly', () => {
    const allowlist = new Set(['a.css', 'b.css']);
    const errors = validateRawCssSunset(['a.css', 'b.css'], allowlist);
    expect(errors).toHaveLength(0);
  });

  it('rejects any new raw CSS file added outside the sunset allowlist', () => {
    const allowlist = new Set(['a.css']);
    const errors = validateRawCssSunset(['a.css', 'new-widget.css'], allowlist);
    expect(errors).toHaveLength(1);
    expect(errors[0]).toContain(
      "New raw stylesheet 'src/styles/new-widget.css'"
    );
  });

  it('requires removing migrated/deleted CSS files from the sunset ratchet', () => {
    const allowlist = new Set(['a.css', 'migrated.css']);
    const errors = validateRawCssSunset(['a.css'], allowlist);
    expect(errors).toHaveLength(1);
    expect(errors[0]).toContain("Sunset entry 'migrated.css' no longer exists");
  });

  it('rejects Storybook-only selectors leaked into production stylesheets', () => {
    const css =
      '.gauge_story_row { display: flex; }\n.avatar-story-box { gap: 8px; }';
    const errors = validateProductionCssContent(css, 'src/styles/gauges.css');
    expect(errors).toHaveLength(2);
    expect(errors[0]).toContain('.gauge_story_row');
    expect(errors[1]).toContain('.avatar-story-box');
  });

  it('accepts clean production stylesheets without story selectors', () => {
    const css = '.card_surface { display: grid; }';
    expect(
      validateProductionCssContent(css, 'src/styles/card.css')
    ).toHaveLength(0);
  });

  it('rejects direct raw CSS imports in component modules', () => {
    const tsx =
      "import '../../styles/custom.css';\nexport const X = () => null;";
    const errors = validateComponentCssImports(
      tsx,
      'src/components/atoms/x.tsx'
    );
    expect(errors).toHaveLength(1);
    expect(errors[0]).toContain('Direct CSS import detected');
  });

  it('verifies the live repository passes the Panda CSS fortress', () => {
    const result = validatePandaPurity();
    expect(result.errors).toEqual([]);
    expect(result.legacyCssCount).toBe(LEGACY_RAW_CSS_SUNSET.size);
    expect(LEGACY_RAW_CSS_SUNSET.has('accordion.css')).toBe(false);
    expect(LEGACY_RAW_CSS_SUNSET.has('vertical-app-bar.css')).toBe(false);
  });
});
