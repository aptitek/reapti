# ReApti

Material Design 3 React Component Library with strict design token enforcement and quality pipelines.

## Features

- **Material Design 3 Design Tokens**: System and reference tokens for color, shape, motion, typography, and elevation.
- **Strict ESLint Guardrails**:
  - Enforced usage of theme tokens (no raw hex/rgb colors, no arbitrary inline styles).
  - Native element restrictions requiring semantic components or design system primitives.
  - Strict a11y (WCAG 2.1 AA) and i18n rules preventing hardcoded customer-facing copy.
  - CSS AST linting via `@eslint/css`.
- **Component Development & Testing**:
  - Storybook with Vite and interaction testing.
  - Vitest test suite for unit, tokens, and storybook tests.
  - Strict TypeScript typechecking.
- **Quality Tooling**:
  - Prettier, Knip, Markdownlint, SonarQube configuration, Husky pre-commit hooks, and Wireit caching.

## Commands

```bash
pnpm run dev          # Start local Vite preview app
pnpm run build        # Build component library and Storybook via Wireit
pnpm run storybook    # Launch Storybook environment
pnpm run lint         # Run all lint checks (eslint, prettier, markdown, knip, typecheck, sonar)
pnpm run test         # Run unit and Storybook test suites
pnpm run format       # Format codebase with Prettier
```
