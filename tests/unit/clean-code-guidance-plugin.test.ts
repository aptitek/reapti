import { Linter } from 'eslint';
import { describe, expect, it } from 'vitest';
import {
  CLEAN_CODE_GUIDANCE,
  cleanCodeGuidancePlugin,
  createGuidedRule,
} from '../../scripts/eslint/clean-code-guidance-plugin.ts';

function lintWithGuidedRule(
  ruleName: string,
  ruleOption: unknown,
  code: string
): Linter.LintMessage[] {
  const linter = new Linter();
  return linter.verify(code, [
    {
      plugins: { 'clean-code': cleanCodeGuidancePlugin },
      rules: {
        [`clean-code/${ruleName}`]: ['error', ruleOption] as Linter.RuleEntry,
      },
    },
  ]);
}

describe('Clean-Code Architectural Guidance ESLint Plugin', () => {
  it('registers all 6 guided size and complexity rules with SRP/DRY/KISS coaching messages', () => {
    const expectedRules = [
      'max-lines',
      'max-lines-per-function',
      'complexity',
      'max-depth',
      'max-params',
      'max-nested-callbacks',
    ];
    expect(Object.keys(cleanCodeGuidancePlugin.rules)).toEqual(expectedRules);
    expect(CLEAN_CODE_GUIDANCE['max-lines']).toContain('SRP');
    expect(CLEAN_CODE_GUIDANCE['max-lines-per-function']).toContain('SRP');
    expect(CLEAN_CODE_GUIDANCE.complexity).toContain('DRY');
    expect(CLEAN_CODE_GUIDANCE['max-depth']).toContain('KISS');
    expect(CLEAN_CODE_GUIDANCE['max-params']).toContain('Parameter Object');
    expect(CLEAN_CODE_GUIDANCE['max-nested-callbacks']).toContain('Pipeline');
  });

  it('appends SRP guidance when max-lines is exceeded', () => {
    const messages = lintWithGuidedRule(
      'max-lines',
      2,
      'const a = 1;\nconst b = 2;\nconst c = 3;\n'
    );
    expect(messages).toHaveLength(1);
    expect(messages[0]?.message).toContain(
      '[SRP — Single Responsibility Principle]'
    );
  });

  it('appends DRY guidance when complexity is exceeded', () => {
    const code =
      'export function f(x) { if (x === 1) return 1; if (x === 2) return 2; return 3; }';
    const messages = lintWithGuidedRule('complexity', 2, code);
    expect(messages).toHaveLength(1);
    expect(messages[0]?.message).toContain('[DRY & Declarative Design]');
  });

  it('appends Parameter Object guidance when max-params is exceeded', () => {
    const messages = lintWithGuidedRule(
      'max-params',
      2,
      'export function f(a, b, c) { return a + b + c; }'
    );
    expect(messages).toHaveLength(1);
    expect(messages[0]?.message).toContain('[KISS — Parameter Object Pattern]');
  });

  it('throws a clear error when wrapping an unknown core rule', () => {
    expect(() => createGuidedRule('non-existent-core-rule', 'hint')).toThrow(
      'Unknown ESLint core rule: non-existent-core-rule'
    );
  });
});
