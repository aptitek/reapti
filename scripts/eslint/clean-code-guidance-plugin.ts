/**
 * Clean-Code Architectural Guidance ESLint Plugin
 *
 * Wraps ESLint's core size & complexity rules so every violation explicitly tells
 * human contributors and AI agents WHICH clean-code principle is violated (SRP, DRY,
 * KISS) and HOW to refactor structurally rather than compressing lines.
 */
import type { Rule } from 'eslint';
import { builtinRules } from 'eslint/use-at-your-own-risk';

export const CLEAN_CODE_GUIDANCE: Readonly<Record<string, string>> = {
  'max-lines':
    '[SRP — Single Responsibility Principle] Do NOT compress code onto single lines. Split cohesive responsibilities into focused modules (pure domain logic in src/lib/, styles in src/tokens/slot-recipes.ts, or dedicated sub-components).',
  'max-lines-per-function':
    '[SRP — Function Decomposition] Do NOT minify or inline logic. Extract a named, single-purpose helper function or sub-component.',
  complexity:
    '[DRY & Declarative Design] Reduce branching by extracting shared pure helpers, lookup tables (Record<K, V>), or discriminated unions instead of chained conditionals.',
  'max-depth':
    '[KISS — Guard Clauses & Early Returns] Flatten nested blocks with early returns and declarative pipelines (.map(), .filter(), .reduce()).',
  'max-params':
    '[KISS — Parameter Object Pattern] Consolidate related parameters into a single typed options or props interface.',
  'max-nested-callbacks':
    '[KISS — Pipeline Composition] Extract named callback helpers or compose small pure functions instead of nesting closures.',
};

function enrichMessages(
  messages: Readonly<Record<string, string>> | undefined,
  guidance: string
): Record<string, string> {
  const result: Record<string, string> = {};
  if (!messages) {
    return result;
  }
  for (const [id, template] of Object.entries(messages)) {
    result[id] = `${template} ${guidance}`;
  }
  return result;
}

export function createGuidedRule(
  coreRuleName: string,
  guidance: string
): Rule.RuleModule {
  const coreRule = builtinRules.get(coreRuleName);
  if (!coreRule) {
    throw new Error(`Unknown ESLint core rule: ${coreRuleName}`);
  }

  return {
    meta: {
      ...coreRule.meta,
      messages: enrichMessages(coreRule.meta?.messages, guidance),
    },
    create(context: Rule.RuleContext): Rule.RuleListener {
      return coreRule.create(context);
    },
  };
}

export const cleanCodeGuidancePlugin: {
  readonly rules: Readonly<Record<string, Rule.RuleModule>>;
} = {
  rules: Object.fromEntries(
    Object.entries(CLEAN_CODE_GUIDANCE).map(([ruleName, guidance]) => [
      ruleName,
      createGuidedRule(ruleName, guidance),
    ])
  ),
};
