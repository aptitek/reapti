---
trigger: always_on
description: Mandatory architectural guardrails, Haskell-grade functional purity rules, and first-time-right quality gate instructions for the Reapti React component library.
---

# Architectural Guardrails & First-Time-Right Quality Gates

This repository (`reapti`) enforces a zero-tolerance, Haskell-grade architectural fortress for a framework-agnostic React component library. Every commit and push is gated by 20 static analysis checks (`pnpm run lint`), strict Conventional Commits (`commitlint.config.mjs`), and 4 test suites (`pnpm run test`: unit 100% coverage, StrykerJS mutation testing `>= 95%`, Storybook browser tests, and Playwright Storybook WCAG 2.2 AA E2E tests).

Attempting to bypass rules with AST hacks, key permutations, type casts, linter suppression comments, config edits, or tautological tests will immediately fail the build. Follow this guide to write code that passes every quality gate on the first attempt.

---

## 1. Absolute Prohibitions (Never Attempt These)

1. **Never use ESLint suppression comments**:
   * `@eslint-community/eslint-comments/no-use` is configured with `allow: []` across `src/`, `tests/`, and `scripts/`.
   * `/* eslint-disable */`, `// eslint-disable-next-line`, and `// eslint-enable` are strictly forbidden. Fix the underlying code instead.
2. **Never tamper with quality gates, linter scripts, or configs to make a build pass**:
   * Modifying `scripts/**`, `eslint.config.js`, `commitlint.config.mjs`, `stryker.config.mjs`, `.dependency-cruiser.cjs`, or `knip.json` is blocked by the pre-commit hook (`scripts/verify-config-lock.ts`) unless explicitly requested and approved by the user (`ALLOW_CONFIG_EDIT=1`).
   * All guardian scripts and ESLint plugins in `scripts/**` must be written in strict TypeScript (`.ts`). Untyped `.js`, `.mjs`, and `.cjs` files in `scripts/` are forbidden.
3. **Never add unused dependencies or unpinned version specifiers**:
   * `knip` enforces zero unused files, exports, or dependencies. Do not dump unused packages into `knip.json`.
   * `scripts/lint-deprecated-deps.ts` forbids deprecated packages (direct or transitive in `pnpm-lock.yaml`) and forbids unpinned version specifiers (`"latest"`, `"*"`, `"next"`) in `package.json`.
4. **Never leak secrets or production stack traces**:
   * `scripts/lint-secrets.ts` and `secretlint` scan the workspace for credentials, tokens, and private keys.
   * Error boundaries must never render `error.stack` in production; always guard stack traces behind `isDev = import.meta.env.DEV`.
5. **Never write lazy or unscoped commit messages (`commitlint.config.mjs`)**:
   * Every commit message must follow `<type>(<scope>): <subject>` with a non-empty architectural scope (`scope-empty: [2, 'never']`) from `ARCHITECTURAL_SCOPES`: `ui`, `tokens`, `exports`, `lib`, `i18n`, `ci`, `lint`, `theme`, `test`, `docs`, `deps`, `config`, `security`, `a11y`, `storybook`.
   * The commit `subject` must be at least **15 characters** (`subject-min-length: [2, 'always', 15]`) and the header at most 100 characters.

---

## 2. The 6 Formal Haskell-Grade Architectural Locks

### Lock 1: `no-as-cast-and-type-predicates` & Referential Transparency (`src/`)

`scripts/eslint/restricted-rules.ts` and `eslint.config.js` enforce pure functional programming and total functions across `src/`:

* **Zero Unsafe Type Coercions (`unsafeCoerce` Ban)**:
  * `as T` (`TSAsExpression`, except `as const`), angle-bracket casts (`<T>x`), and non-null assertions (`x!`) are strictly forbidden in `src/`.
  * Manual type predicates (`x is T` / `TSTypePredicate`) are forbidden in `src/` to prevent unsound type narrowing. Use discriminated unions or total conversion functions (e.g., `resolveLocale(value: string): Locale`).
* **Immutability & Pure Control Flow**:
  * Mutable variable bindings (`let`, `var`) and variable/property reassignments (`AssignmentExpression`) are forbidden in `src/`. Use `const` bindings exclusively.
  * Imperative loops (`for`, `for..in`, `for..of`, `while`, `do..while`) are forbidden in `src/`. Use declarative functional transformations (`.map()`, `.filter()`, `.reduce()`).
  * Mutating collection methods (`.push()`, `.pop()`, `.shift()`, `.unshift()`, `.splice()`, `.sort()`, `.reverse()`, `.fill()`, `.copyWithin()`) are forbidden in `src/`. Use immutable alternatives (`.toSorted()`, `.toSpliced()`, `.toReversed()`, `.concat()`).
  * `else` and `else if` branches (`IfStatement[alternate!=null]` and `no-else-return`) are forbidden in `src/`. Use early returns or declarative expressions.
* **Total Functions (Zero Runtime Exceptions in Pure Modules)**:
  * `throw` (`ThrowStatement`) and `try / catch` (`TryStatement`) are forbidden across `src/`.

### Lock 2: `strict-i18n-strings` & Translation Entropy (`en` <-> `fr`)

* **Total Ban on Hardcoded User-Facing Strings in `.tsx` (Inside & Outside JSX/Functions)**:
  * `scripts/eslint/restricted-rules.ts` (`restrictedSyntaxRules` and `tsxStrictI18nSyntaxRules`) blocks:
    * Raw JSX text (`<Box>Hello</Box>`), JSX string literals (`<Box>{'Hello'}</Box>`), and JSX template literals (`<Box>{`Hello`}</Box>`).
    * String expressions in JSX (`{'Hello ' + name}`, `{String('Hello')}`, `{['Hello']}`).
    * Prose strings or capitalized UI literals (`'Bonjour'`, `'Submit'`, `'Mon texte'`) assigned to variables, object properties, array elements, return statements, or default parameters **anywhere** in a `.tsx` file — including module-scope constants outside functions.
    * Hardcoded strings in `alt`, `aria-label`, `aria-placeholder`, `aria-roledescription`, `aria-valuetext`, or `title`.
* **Translation Entropy Verification (`scripts/lint-mdx-purity.ts`)**:
  * `parseA11yStringsFromSource` and `validateI18nDictionaryEntropy` parse the AST of `src/i18n/strings.ts` and verify that:
    1. Every key in `A11Y_STRINGS.en` exists in `A11Y_STRINGS.fr` (and vice-versa) with non-empty values.
    2. No alphabetical phrase (`/[a-zA-Z]{3,}/`) is copy-pasted untranslated between `en` and `fr`.

### Lock 3: `md3-color-pairing` (Algebraic Material Design 3 Color Pairing)

The `m3-tokens/enforce-color-pairing` rule in `scripts/eslint/m3-tokens-plugin.ts` (backed by `MD3_COLOR_PAIRINGS` in `scripts/eslint/ast-helpers.ts`) enforces Material Design 3 color algebra:

* Whenever a `cva()` or `sva()` recipe `base` block sets `bg` or `backgroundColor` to an MD3 container/surface token, it **must** explicitly declare the paired `color` token in the same block:
  * `primary` -> `onPrimary`
  * `primaryContainer` -> `onPrimaryContainer`
  * `secondary` -> `onSecondary`
  * `secondaryContainer` -> `onSecondaryContainer`
  * `tertiary` -> `onTertiary`
  * `tertiaryContainer` -> `onTertiaryContainer`
  * `error` -> `onError`
  * `errorContainer` -> `onErrorContainer`
  * `background` -> `onBackground`
  * `surface`, `surfaceDim`, `surfaceBright`, `surfaceContainerLowest`, `surfaceContainerLow`, `surfaceContainer`, `surfaceContainerHigh`, `surfaceContainerHighest` -> `onSurface` (or `onSurfaceVariant`)
  * `surfaceVariant` -> `onSurfaceVariant` (or `onSurface`)
  * `inverseSurface` -> `inverseOnSurface`
* Any mismatched `bg` + `color` pairing on a recipe object or JSX element (e.g., `bg="surfaceContainer" color="onPrimary"`) is immediately rejected.

### Lock 4: `true-atomic-purity` (UI Primitives, Hook Bans, Atomic Design Hierarchy & Barrel Exports)

* **Ban on Intrinsic HTML Elements, `<panda.div>`, and `panda('div')` Factories**:
  * Raw lowercase HTML elements (`<div>`, `<span>`, `<button>`, etc.) are forbidden in JSX except M3 custom elements (`<m3e-*>`, `<md-*>`).
  * Generic `<panda.div>`, `<panda.span>`, `<panda.button>`, `<panda.meta>`, aliased `<p.div>`, and factory calls `panda('div', ...)` (`CallExpression[callee.name="panda"]`) are strictly forbidden.
  * Use dedicated Panda layout primitives (`<Box>`, `<Flex>`, `<Grid>`, `<Stack>`, `<HStack>`, `<VStack>`, `<Center>`, `<Container>`) from `styled-system/jsx`, semantic landmarks (`<panda.main>`, `<panda.section>`, `<panda.h1>`, `<panda.pre>`, `<panda.code>`), and `@m3e/react` components.
* **Ban on Imperative Effect Hooks in UI**:
  * Importing or calling `useEffect` or `useLayoutEffect` is forbidden across `src/components/**`.
* **Strict Downward Atomic Hierarchy (`eslint-plugin-boundaries` & `.dependency-cruiser.cjs`)**:
  * `src/components/atoms/**`: **100% stateless pure functions**. All React hooks (`useState`, `useReducer`, `useContext`, `useRef`, etc.) are forbidden in `atoms/`. May only import from `tokens`, `theme`, `i18n`, `types`.
  * `src/components/molecules/**`: May compose `atoms`, `tokens`, `theme`, `i18n`, `types`.
  * `src/components/organisms/**`: May compose `molecules` and `atoms`.
  * `src/components/templates/**`: Pure spatial geometry and `ReactNode` slots only. Forbidden from importing `src/i18n/`.
  * `src/index.ts` (`lint:exports` via `scripts/lint-exports.ts`): Must explicitly re-export 100% of public components, hooks, tokens, i18n helpers, and TypeScript types in `src/` without wildcard (`export *`) exports.

### Lock 5: `ast-recipe-dedup` (Commutative Panda CSS Recipe Deduplication)

The `panda-recipes/enforce-recipe-usage` rule in `scripts/eslint/panda-recipes-plugin.ts`:

* Limits inline style props to **max 3** per Panda JSX element or `css()` call, bans conditional expressions (ternaries/logical operators) in style props, and bans JSX prop spreading (`{...props}`).
* Requires `defaultVariants` whenever `variants` is defined in `cva()` / `sva()`, and requires every slot in `sva({ slots: [...] })` to be styled under `base`.
* **Canonical Commutative Deduplication**: Extracts and alphabetically sorts `property=token` pairs from every `cva()` and `sva()` `base` block (`extractCanonicalStylePairs`). If two recipe blocks share **3 or more identical `property=token` pairs** — even with permuted key order — ESLint reports a `duplicateRecipeBlock` violation. Reuse canonical recipes (such as `surfaceCard` from `styled-system/recipes`) instead of duplicating style definitions.

### Lock 6: `test-assertion-purity` & StrykerJS Mutation Testing (Anti-Fraud Unit & Integration Testing)

In `tests/**/*.{ts,tsx}`, `eslint.config.js` and `stryker.config.mjs` forbid:

* Skipped, focused, or todo tests (`it.skip`, `test.only`, `it.todo`).
* Hollow test blocks without an `expect(...)` call.
* **Weak or tautological assertions**: `.toBeTruthy()`, `.toBeFalsy()`, `.toBeDefined()`, `.toMatchSnapshot()`, and `.toMatchInlineSnapshot()`. Always assert concrete values (`.toBe()`, `.toEqual()`, `.toStrictEqual()`, `.toContain()`, `.toHaveLength()`).
* **Module mocking**: `vi.mock()` and `jest.mock()` are forbidden. Test real module compositions or inject dependencies explicitly via function parameters.
* **Surviving Mutants (`pnpm run test:mutation`)**: StrykerJS (`stryker.config.mjs`) mutates `src/**` with `@stryker-mutator/vitest-runner` and enforces a strict `break: 95` mutation score threshold. Every conditional branch, fallback expression, and status code in `src/` must be killed by a concrete unit test assertion.

### Lock 7: `panda-css-fortress`, Pure `src/lib/` Boundary & Native `@m3e/react` First

`scripts/lint-panda-purity.ts` (`lint:panda`), `eslint.config.js`, and `.dependency-cruiser.cjs` enforce:

* **Mandatory Panda CSS for All UI Styling**:
  * Creating any new raw CSS file in `src/styles/*.css` is **strictly forbidden**. All new and refactored component styles must be authored with Panda CSS (`cva()`, `sva()`, `styled-system/recipes`, `styled-system/jsx` layout primitives, and `cx()`).
  * `LEGACY_RAW_CSS_SUNSET` in `scripts/lint-panda-purity.ts` acts as a **monotonic sunset ratchet**: whenever a legacy stylesheet is migrated or deleted, its entry must be removed from the allowlist so the count only ever decreases.
  * Direct `.css` imports inside `src/components/**` and Storybook-only selectors (`*_story_*`, `*-story-*`) in production stylesheets (`src/styles/**`, `src/tokens/**`) are strictly forbidden.
* **Pure `src/lib/` Utility Layer**:
  * Generic math, geometry, SVG, localized `Intl` date/time/duration formatting, DOM/Shadow-DOM/drag runtimes, and 2D Canvas / 3D / WebGL engines belong in `src/lib/**` (which may only import from `tokens`, `types`, and `lib`).
  * `src/theme/**` is reserved exclusively for theme definitions and the theme engine (`theme-engine.ts`, `debug-theme.ts`).
* **Native `@m3e/react` Primitives First**:
  * Never reimplement a primitive already provided by `@m3e/react` (`M3eAccordion`/`M3eExpansionPanel`, `M3eCard`, `M3eSkeleton`, `M3eLoadingIndicator`, `M3eNavRail`, `M3eButton`, `M3eIconButton`, `M3eFab`, `M3eBadge`, `M3eSwitch`, `M3eShape`, `M3eAssistChip`).
  * Use `M3eIconButton` for all icon-only actions, `M3eButton`/`M3eFab` for labelled actions, `Badge` strictly for non-button status/count indicators, and `M3eCard` + `surfaceCard` as the atomic card foundation.

---

## 3. Code Complexity, Size Limits & Architectural Remediation Matrix

Every module is subject to strict SRP, DRY (`garde` `GF020` AST clone detection), and KISS constraints enforced by `scripts/eslint/clean-code-guidance-plugin.ts` (`clean-code/*`) and `garde-fou.toml`.

**NEVER compress code onto unreadable single lines or delete logic to stay under a limit.** Each limit corresponds to a specific clean-code principle and concrete structural refactoring:

| Metric & ESLint Rule | `src/**` | `scripts/**` / `tests/**` | Principle | What the Agent MUST Do When Exceeded |
| --- | --- | --- | --- | --- |
| **File length (`clean-code/max-lines`)** | `<= 150` (`<= 256` tokens/theme) | `<= 256` (`scripts/**`) | **SRP (Single Responsibility)** | Split cohesive responsibilities into separate modules: pure logic to `src/lib/`, Panda recipes to `src/tokens/slot-recipes.ts`, or dedicated sub-components. |
| **Function length (`clean-code/max-lines-per-function`)** | `<= 28` | `<= 64` (`scripts/**`) | **SRP (Function Decomposition)** | Extract named, single-purpose helper functions or small sub-components. |
| **Cyclomatic complexity (`clean-code/complexity`)** | `<= 3` | `<= 8` | **DRY & Declarative Design** | Replace branching chains with lookup tables (`Record<K, V>`), discriminated unions, or shared pure helpers. |
| **Nesting depth (`clean-code/max-depth`)** | `<= 1` (zero `else`) | `<= 3` | **KISS (Guard Clauses)** | Flatten nested blocks using early returns and functional pipelines (`.map()`, `.filter()`, `.reduce()`). |
| **Parameter count (`clean-code/max-params`)** | `<= 3` | `<= 3` | **KISS (Parameter Object)** | Consolidate related arguments into a single typed `options` or `props` interface. |
| **Nested callbacks (`clean-code/max-nested-callbacks`)** | `<= 3` | `<= 3` | **KISS (Pipeline Composition)** | Extract named callback helpers or compose small pure functions instead of nesting closures. |

* **Guardian Script Independence & TDD (`scripts/**`)**:
  * `.dependency-cruiser.cjs` (`scripts-independence` via `depcruise src scripts`) forbids `scripts/**` from importing runtime modules from `src/` or `tests/`. Guardian scripts inspect `src/` via the TypeScript Compiler AST (`ts.createSourceFile`).
  * Both `scripts/lint-tdd-companions.ts` and `scripts/verify-tdd-staged.ts` enforce that **every module in `src/**` and `scripts/**`** has an active unit test companion in `tests/unit/*.test.{ts,tsx}` and that modifying any `src/` or `scripts/` file stages its corresponding unit test.

---

## 4. Mandatory `mise` Shims & `Taskfile.yml` Workflow (`task`)

**ALL future sessions and AI agents MUST execute project commands through `mise` shims (`$HOME/.local/share/mise/shims`) and `task` (`Taskfile.yml`).**

* **Never** call raw `node_modules/.bin/*`, global system `node`/`npm`, or unpinned binaries directly.
* If running in a non-interactive shell where `mise` is not activated, prepend the shims directory first:
  ```bash
  export PATH="$HOME/.local/share/mise/shims:$PATH"
  ```
* **Pinned Toolchain (`mise.toml`)** (zero `"latest"` / `"*"` specifiers):
  * `"github:aptitek/garde-fou" = "0.5.0"` (`garde` Rust static analyzer + BLAKE3 cache)
  * `node = "26.13.1"`, `pnpm = "12.14.0"`, `task = "3.54.0"`
  * `gitleaks = "8.30.1"` (secrets scanner for `garde` `GF041`)
  * `osv-scanner = "2.7.1"` (supply-chain CVE scanner for `garde` `GF042`)

### Canonical `Taskfile.yml` Commands (`task <name>`)

| `task` Command | Alias | Purpose |
| --- | --- | --- |
| `task storybook` | `task sb` / `task dev` | Launch Storybook dev server on port `6006` (auto-runs cached `codegen:panda`) |
| `task garde` | — | Run BLAKE3-cached Garde-fou workspace check (`--format agent`) |
| `task garde:staged` | — | Fast incremental Garde-fou check on staged Git files only |
| `task garde:full` | — | Strict full Garde-fou check (`--strict-tools --no-cache`: `gitleaks` + `osv-scanner`) |
| `task check:quick` | `task cq` | **Tier 1**: Fast inner-loop (`garde:staged` + ESLint + incremental `tsc` + core invariants + `test:unit`) |
| `task check:commit` | `task cc` | **Tier 2**: Lightweight, fast pre-commit gate (staged `garde` + incremental `tsc` + core invariants + `test:unit`) |
| `task check:push` | `task cp` / `task check` | **Tier 3**: Complete pre-push fortress (all lints + `garde:full` + `pnpm audit` + all 4 test suites + `build`) |
| `task test:unit` | `task tq` / `task test:quick` | Run fast unit tests (`vitest run --project=unit`) |
| `task test:tdd` | — | Run unit tests in interactive watch mode |
| `task test:coverage` | — | Run unit tests with V8 coverage + LCOV verified by `garde check --lcov coverage/lcov.info` |
| `task test:mutation` | — | Run incremental StrykerJS mutation tests verified by `garde check --mutants reports/mutation/mutation.json` |
| `task test:stories` | — | Run headless Chromium Storybook component tests |
| `task test:e2e` | — | Run Playwright WCAG 2.2 AA E2E tests against built Storybook |
| `task test` | — | Run all 4 test suites (`coverage`, `mutation`, `stories`, `e2e`) in parallel |
| `task lint` | — | Run Garde-fou + all domain-specific static gates in parallel |
| `task lint:fix` | — | Auto-fix ESLint, Knip, and Prettier issues |
| `task format` | `task fmt` | Format codebase with Prettier (metadata cache) |
| `task build` | — | Checksum-cached parallel library ESM + declaration + Storybook static build |
| `task clean` | — | Clean build, coverage, `.task`, `.wireit`, `.garde-fou-cache`, and report artifacts |

---

## 5. Streamlined Garde-fou + Taskfile Fortress & 3-Tier Caching

All heavy duplication (`jscpd`, `secretlint`, `snyk`, `@sonar/scan`) has been migrated to **Garde-fou** (`garde`) and **Taskfile** (`Taskfile.yml`) with layered caching:
* **Garde-fou BLAKE3 AST & Scanner Cache**: `.garde-fou-cache/`
* **Taskfile Checksum Cache**: `.task/` (`method: checksum` on `codegen:panda`, `build:lib`, `build:storybook`)
* **ESLint & Prettier Metadata Caches**: `node_modules/.cache/eslint/` & `node_modules/.cache/prettier/.prettiercache`
* **TypeScript Incremental Build Info**: `node_modules/.cache/tsbuildinfo/`
* **Dependency Cruiser & Knip Caches**: `node_modules/.cache/dependency-cruiser` & `node_modules/.cache/knip/`
* **StrykerJS Incremental Mutation Cache**: `node_modules/.cache/stryker/incremental.json`

### 3-Tier Verification Strategy (Light Commit / Complete Push)

1. **Tier 1 — Inner-Loop (`task cq` / `task check:quick`)**:
   * Fast staged `garde` + cached ESLint + incremental `tsc` + core invariants (`boundaries`, `exports`, `panda`, `tdd`) + fast `test:unit`.
2. **Tier 2 — Lightweight Pre-Commit (`.husky/pre-commit` -> `task cc` / `task check:commit`)**:
   * Runs `verify-config-lock.ts` -> `verify-tdd-staged.ts` -> `garde check --staged --format agent` -> `lint-staged` (ESLint + Prettier on staged files only) -> `task check:commit` (incremental `tsc` + core invariants + fast `test:unit`).
   * Intentionally skips slow full-repo coverage, mutation, Storybook browser, and Playwright E2E so commits stay fast.
3. **Tier 3 — Complete Pre-Push & CI Fortress (`.husky/pre-push` -> `task cp` / `task check:push`)**:
   * Runs `task lint` + `task garde:full` (`--strict-tools --no-cache` with `gitleaks` & `osv-scanner`) + `task lint:audit` + `task test` (`test:coverage` with LCOV -> `garde --lcov`, `test:mutation` incremental Stryker -> `garde --mutants`, `test:stories`, `test:e2e`) + `task build`.

```bash
# Launch Storybook dev server (port 6006)
task sb

# Rapid inner-loop check (Tier 1)
task cq

# Fast unit tests only
task tq

# Lightweight pre-commit check (Tier 2)
task fmt && task cc

# Complete pre-push fortress (Tier 3)
task cp
```
