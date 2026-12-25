# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

GPT-Vis is an AI-native, framework-agnostic visualization library for LLM applications. It provides a markdown-like syntax that LLMs can generate to render a variety of chart types. Built on @antv/g2 v5 (statistical charts) and @antv/g6 v5 (graph charts). Published as `@antv/gpt-vis` on npm.

## Commands

```bash
# Install dependencies
pnpm install

# Development build (ESM only, faster)
pnpm dev

# Production build (ESM, CJS, UMD outputs via father)
pnpm build

# Lint TypeScript
pnpm lint:ts

# Lint with auto-fix
pnpm lint:ts-fix

# Format code
pnpm format

# Run all tests
pnpm test

# Run tests in watch mode
pnpm test:watch

# Run single test file
pnpm vitest run __tests__/vis/line.test.ts

# Documentation site
cd site && pnpm dev      # Start Next.js dev server
```

## Build System

Uses `father` (configured in `.fatherrc.ts`):

- **Dev mode** (`pnpm dev`): ESM output only → `dist/esm`
- **Production** (`pnpm build`): ESM + CJS (`dist/cjs`) + UMD (`dist/umd/index.min.js`)
- UMD global export name: `GPTVis`, targets Chrome 80+
- Size limits enforced: UMD max 3 MB uncompressed, 1 MB gzipped

## Architecture

### Core Structure

```
src/
├── index.ts           # Public exports (GPTVis class + all chart components)
├── gpt-vis/           # Unified GPTVis class - main API entry point
├── syntax/            # Parser for markdown-like vis syntax
├── types/             # Shared TypeScript interfaces
├── theme/             # Theme resolution, merging, and renderer adapters
├── util/              # Shared chart, interaction, and container utilities
├── vis/               # Individual chart components
└── vis-wrapper/       # Optional UI wrapper with tabs/download/copy/zoom
```

### Key Patterns

**Chart Component Pattern**: Each chart in `src/vis/<type>/index.ts` follows this factory pattern:

```typescript
export interface XxxConfig {
  type?: 'xxx';           // Chart type identifier
   XxxDataItem[];    // Data structure
  title?: string;
  theme?: ThemeInput;
  style?: ThemeStyle; // Charts can extend this with chart-local options
}

export interface XxxInstance {
  render: (config: XxxConfig) => void;
  destroy: () => void;
}

export const Xxx = (options: VisualizationOptions): XxxInstance => {
  // Creates G2 Chart instance
  // Returns render/destroy methods
};
```

**G6-based Chart Pattern**: Charts built on `@antv/g6` follow the same pattern but also expose zoom control methods in the returned instance:

```typescript
export const Xxx = (options: VisualizationOptions) => {
  // Creates G6 Graph instance
  return {
    render,
    destroy,
    zoomTo: (zoom: number) => graph?.zoomTo(zoom), // Set zoom level
    getZoom: () => graph?.getZoom() ?? 1, // Get current zoom level
  };
};
```

All G6-based charts must expose `zoomTo` and `getZoom` to allow callers to programmatically control zoom for a better user experience.

**GPTVis Unified API**: The `GPTVis` class (`src/gpt-vis/index.ts`) provides:

- Registry of all chart types
- `render(config)` accepts either config object or syntax string
- `destroy()` cleanup

**Syntax Parser**: `src/syntax/parser.ts` converts markdown-like syntax to config objects:

```
vis line
data
  - time 2020
    value 100
title My Chart
```

→ `{ type: 'line',  [{ time: '2020', value: 100 }], title: 'My Chart' }`

Parser details:

- **Special array sections**: `data`, `categories`, `series`, `children`, `nodes`, `edges` are parsed as arrays
- **Special object sections**: `style` is parsed as a nested object
- **Value coercion**: Values auto-coerce to number/boolean; use quotes (single or double) to preserve strings with spaces or prevent coercion
- **Hierarchical data**: `children` supports nesting for mind-map, treemap, etc.

**Streaming Support**: Use `isVisSyntax()` to detect if a string starts with `vis ` prefix, enabling real-time rendering of LLM output:

```typescript
import { GPTVis, isVisSyntax } from '@antv/gpt-vis';

let buffer = '';
function onToken(token) {
  buffer += token;
  if (isVisSyntax(buffer)) {
    gptVis.render(buffer); // Re-render as content streams in
  }
}
```

**Vis-Wrapper**: Optional UI container (`wrapper: true` in `VisualizationOptions`) that adds Chart/Code tabs, PNG download (via snapdom), copy code, and zoom controls for G6 charts. Supports `zh-CN` and `en-US` labels.

### Supported Chart Types

G2-based: `area`, `bar`, `boxplot`, `column`, `dual-axes`, `funnel`, `histogram`, `line`, `liquid`, `pie`, `radar`, `sankey`, `scatter`, `treemap`, `venn`, `violin`, `waterfall`, `word-cloud`

G6-based (expose `zoomTo`/`getZoom` in addition to `render`/`destroy`): `fishbone-diagram`, `flow-diagram`, `indented-tree`, `mindmap`, `network-graph`, `organization-chart`

Other renderers: `table` uses HTML; `summary` uses AntV T8.

### Theme System

Public theme types live in `src/types/theme.ts`: `ThemeSpec`, `ThemeSeedTokens`, `ThemeStyle`, and `ThemeInput`. The `theme` option accepts a built-in name (`default`, `dark`, `academy`, or the `light` alias) or a reusable ThemeSpec object. The default is `default`. A custom theme's `id` is metadata, not a registered name.

Charts use one entry point, `getThemeObject` from `src/theme`, to resolve, merge, filter, and adapt appearance. Renderer-specific defaults, token expansion, and field whitelists live together in `src/theme/adapters/{g2,g6,table,summary}.ts`; shared defaults and palette normalization live in `src/theme/shared.ts`.

Priority: single-chart config > custom ThemeSpec > built-in theme. Styles merge as built-in defaults → tokens → shared `style` → `charts[type].style` → local `style`. Nested objects merge; arrays replace. A chart-level `theme` replaces the constructor's selection. Themes control appearance, not data, layout, behavior, or mark visibility; unknown style fields are ignored. Summary takes its theme at construction and renders T8 text, without per-render style objects.

`site/app/themes/` provides Theme Studio with editable presets, JSON preview, sharing, and an AI prompt. Studio presets are ThemeSpec objects, not additional built-in theme names.

### Annotation Module Boundaries

Keep `src/annotation/components/` a flat catalog: one kebab-case file per registered annotation type, re-exported by `index.ts`. Components own validation, defaults, selection and the combination of drawing capabilities that defines an effect. Keep private algorithms local; do not add helper-only files to the catalog.

Organize shared operations by capability (`label`, `layout`, `scale`, `paint`), not by the annotation that first needed them. Share rules and resource management without forcing distinct algorithms into one. A binding owns its effects and the runtime schedules their updates and cleanup; do not add per-annotation lifecycle branches to a renderer.

Cross-directory consumers must use `src/annotation/components/index.ts` and access annotation-specific capabilities through annotation objects. Each host implementation returns its marks and optional `update`/`cleanup` hooks; the registry aggregates these hooks and the runtime invokes them. Component effects and resources belong to the returned instance, including when the same annotation type occurs in separate batches.

`src/annotation/runtime/index.ts` exports one binding function, `bindAnnotations`, and the context types needed by components and the registry. All renderer bindings accept the same `AnnotationBindingOptions` signature, a union discriminated by the required `renderer` field (`g2`, `g6`, `table`, or `summary`). Each renderer file checks this field rather than inferring its renderer from other parameter names; the index only delegates and returns the selected cleanup function. Use named imports rather than namespace imports. Cross-directory consumers must use this index; files within each directory may import their own implementation files directly. Apply these boundaries to tests as well.

### Dependencies

- `@antv/g2` v5.4+ - Core charting engine (G2-based charts)
- `@antv/g6` v5.1+ - Graph visualization engine (G6-based charts)
- `@antv/t8` - Additional visualization utilities
- `@zumer/snapdom` - DOM snapshot for chart download

## Testing

Tests are in `__tests__/` and use Vitest (Node environment, globals enabled). Test directories mirror the source: `vis/<type>.test.ts`, `theme/`, `syntax/`, and `util/`. Reusable renderer mocks live in `__tests__/helpers/`. The documentation site does not have unit tests; validate it with type checks, lint, builds, and browser checks.

Use TypeScript checks for type declarations and interfaces; do not add unit tests solely for these contracts. Avoid tests that only repeat static option lists, chart or preset counts, or specific preset colors. Focus tests on runtime behavior and bug regressions, such as theme lookup, override priority, configuration isolation, and renderer integration.

```bash
pnpm test              # Run all tests
pnpm test:watch        # Watch mode
pnpm vitest run __tests__/syntax/parser.test.ts  # Single file
```

## Site (Documentation)

The `site/` directory is a separate Next.js 16 app (App Router) with its own `package.json`:

- React 19, Tailwind CSS 4, Shiki for syntax highlighting
- Consumes main package via `"@antv/gpt-vis": "file:.."`
- Deployed to GitHub Pages on pushes to the `ai` branch (via `.github/workflows/deploy.yml`)
- **Responsive**: Site supports mobile devices. All layout changes and new content must be compatible with both desktop and mobile viewports

## CI/CD

- **ci.yml**: Runs lint, format check, tests, and build on every push (Node 20, pnpm 9)
- **deploy.yml**: Deploys site to GitHub Pages on `ai` branch pushes
- **publish.yml**: Triggered on tag push matching `v*.*.*` (e.g. `v1.0.0`, `v1.0.0-beta.3`), builds and publishes to npm; beta tags publish with `--tag beta`
- **publish-ssr.yml**: Manually triggered (`workflow_dispatch`) to build and publish `gpt-vis-ssr` (`bindings/gpt-vis-ssr`); accepts an optional `tag` input (e.g. `beta`, `latest`) passed as `--tag` to npm publish
- Pre-commit hooks (husky): `lint-staged` runs eslint + prettier on staged files; `commitlint` validates commit messages

## Knowledge Base

`knowledges/` contains Chinese markdown files documenting each chart type's use cases, data requirements, and best practices. Used to train/educate LLMs on proper chart selection.

## Skills

`skills/chart-visualization/` contains the chart-visualization skill for AI assistants.

`skills/theme-creator/` contains the self-contained ThemeSpec creation skill, including supported fields, chart capabilities, and design guidance.

## Contributing

This project only merges AI-generated code. Submit an Issue, tag @copilot, then submit PR with the generated code.

## Commit Convention

Uses conventional commits with commitlint (max header length: 100). Types: `build`, `chore`, `ci`, `docs`, `feat`, `fix`, `perf`, `refactor`, `revert`, `style`, `test`, `deps`, `wip`.

## Node/pnpm Requirements

- Node.js >= 20
- pnpm >= 8 (CI uses pnpm 9)
