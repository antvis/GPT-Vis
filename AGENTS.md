# Developing GPT-Vis

Use Node.js 20+ and pnpm 8+. Run these from the repository root:

```sh
pnpm install
pnpm test __tests__/vis/line.test.ts  # Replace with the affected test file
pnpm lint:ts
pnpm check-format
pnpm test
pnpm build
```

## Where code belongs

Check sibling charts and existing callers first. **If a rule changes, where should we edit it once?** Share decisions about style, visibility and cleanup by capability. Keep feature-specific calculations local.

- `src/vis/<type>/`: transform data, map fields, configure scales and compose layers. Import utilities through `src/util/index.ts`. G6 charts also expose `zoomTo` and `getZoom`.
- `src/theme/`: resolve mark styles and precedence (chart overrides > custom theme > built-in defaults). Pass only the facts needed for styling, not the full dataset.
- `src/util/component/`: format and lay out axes, legends, labels and tooltips. Extend existing entry points: both continuous and categorical legends use `getLegend`.
- `src/util/animation.ts` owns animation policy. `src/util/interaction.ts` binds events and returns cleanup. Charts call cleanup before re-render and on destroy.
- `src/annotation/components/`: one kebab-case file per registered annotation, exported through `index.ts`. Components own validation, defaults, selection and how drawing operations combine. Keep private algorithms local and shared drawing capabilities outside `components/`.
- `src/annotation/runtime/`: use `bindAnnotations` with an explicit `renderer`. Manage updates and cleanup per binding, without branching on annotation type. Use named imports from the `components/` and `runtime/` indexes across directories, including in tests.

Normalize modes once per render. For example, [Line](src/vis/line/index.ts) passes grouping and panel information to `getLegend`. The legend decides whether `mini` hides it; the chart must not override that result.

```ts
const mini = getMini(config.mini);
const legend = getLegend({ visible: hasGroupField && !panel?.groups, mini });
```

## Review and testing

- Prefer one public API over parallel options. When changing a published contract, explain the migration cost versus keeping an alias. Update affected types, examples and docs together.
- Test shared rules in the owning module and chart wiring in `__tests__/vis/`. Cover behavior and regressions, not lists of presets or chart counts. Use TypeScript for type contracts.
- For [site changes](site/CONTRIBUTING.md), check desktop and mobile layouts.
- Follow the [contribution policy](README.md#contributing) and use Conventional Commits. After rebasing, review the full diff against the target branch, including files that merged cleanly.

### Rendering changes

Rebuild and compare affected screenshots before and after. Replace `chart-line-trend` with the fixture ID:

```sh
pnpm exec playwright install chromium  # Once
pnpm build
pnpm test __tests__/visual/cases.test.ts
CAPTURE_VISUAL=true pnpm test __tests__/visual/capture.test.ts -t chart-line-trend
```

Use one fixture per screenshot under `__tests__/visual/`: `charts/<type>/chart-<type>-<scenario>.ts` or `annotations/<type>/annotation-<type>-<scenario>.ts`. Use lowercase kebab-case, e.g. `annotation-max-x-bar-default.ts`. Keep PNGs flat with matching basenames. Preserve existing IDs.
