# GPT-Vis website

The 1.x website, chart examples, Theme Studio, and documentation share a Next.js 16 application. The site exports static files for GitHub Pages.

## Development

Use Node.js 22 or later. Install the main package dependencies and build it from the repository root, then install the site dependencies:

```bash
pnpm install
pnpm build
cd site
pnpm install
pnpm dev
```

Live previews use the library source so the homepage, examples, and documentation stay aligned. The SDK snippets use the published `@antv/gpt-vis` API.

## Code organization

- Keep homepage-only components and their CSS Modules together in `app/components/home/`.
- Keep components reused by multiple pages, such as `GenerationDemo` and `LiveChart`, in `app/components/` with their own styles.
- Keep route-specific components inside that route, such as `app/examples/components/` and `app/docs/components/`.
- Use `app/home.module.css` for homepage layout and `app/globals.css` for site-wide foundations and shared controls. Put feature styles next to their components.

## Production

```bash
cd site
pnpm exec playwright install chromium
pnpm build
```

Deploy the generated `out/` directory. `next start` does not serve a static export.

## Documentation

- Author guides in `content/docs/*.mdx`.
- Register each guide in `app/lib/docs.ts` and `content/docs/index.ts`.
- `app/docs/LayoutContent.tsx` supplies the shared reading layout, search, and navigation.
- `app/docs/components/DocPage.tsx` reads the source for Copy Markdown.
- Old `/docs#...` links are mapped in `legacyDocLinks`.
- Maintain and commit `public/llms.txt` by hand. When adding, renaming, or removing guides, update its titles, descriptions, and URLs in the same change. Also update its usage guidance when the public API or installation instructions change.
- `pnpm check:docs` validates document and chart links without generating files.
- Use “theme configuration” in product copy and guides. Reserve `ThemeSpec` for the actual TypeScript type in code and API references.
- Copy Markdown reads MDX source directly and removes live UI components; separate `.md` files are not generated.
- Development and production builds package `skills/chart-visualization/` into `public/downloads/chart-visualization.zip`. This generated ZIP is not committed.

## Languages

English keeps the existing URLs. Chinese pages use `/zh`, including `/zh/docs`, `/zh/examples`, and `/zh/themes`. Both languages are exported as static HTML. Route groups in `app/(en)/` and `app/(zh)/` wrap shared page implementations; keep new page behavior in the shared components.

- UI messages use the English source text as keys in `messages/zh.json`. Server components use `getTranslator(locale)`; client components use `useTranslation()`.
- Use `LocaleLink` for page links and `localeHref()` for programmatic navigation. Downloads, images, and external links keep their original addresses.
- Keep Chinese guides in `content/docs/zh/`, with the same file names as the English guides. Register both imports in `content/docs/index.ts`. Preserve heading IDs across languages so deep links survive a language switch. Keep fenced code examples identical.
- Example descriptions and configuration help share the message dictionary. Sample translation preserves configuration keys and numeric values. Keep custom theme IDs and labels intact.
- The header switch preserves query parameters and fragments, including shared themes. The homepage honors a saved language choice; direct links to other pages use their explicit language.
- Run `pnpm check:docs` and `pnpm check:i18n`. After building, run `pnpm check:i18n --export` to validate exported page links, language metadata, and anchors.

The homepage theme gallery uses local selection only. Theme Studio keeps its own draft and supports importing, exporting, and sharing theme JSON. Documentation and chart examples render the settings shown in their code. The SDK and website share presets from `src/theme/presets.ts`; Studio usage code uses names for unchanged presets and complete JSON objects for custom themes.

Third-party source attribution for the Pop gallery preset is recorded in [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md).

Agent Skill is an existing capability. Terminal Skill installation uses the third-party skills installer; GPT-Vis does not ship an independent chart CLI. Future features on the homepage must stay labeled Coming soon until released.

The analysis gallery pairs AVA's existing analysis-to-visualization workflow with live GPT-Vis charts. Its scenarios use fixed sample data and predefined findings; it does not call an analysis service. Keep chart values, metrics, source tables, and copied JSON consistent. AVA links point to its analysis interface and visualization documentation; planned analytical expression remains in the Coming soon cards below.

The homepage streaming demo uses AI SDK `useChat` with a browser-local `ChatTransport` in `app/components/agent-demo-transport.ts`. It streams text, tool-call states, accumulated chart Syntax, and a final insight. The agent responses and tool results are simulated from six sample rows; GPT-Vis renders the charts live. Three sample questions cover monthly columns, a trend line, and quarterly totals. Stop/replay use the SDK lifecycle; playback pauses offscreen and in background tabs. Reduced motion shows the completed response immediately. No model endpoint, API key, or server route is required. A production chat can replace the local transport with `DefaultChatTransport` connected to its own authenticated backend.

Theme Studio renders the chart gallery directly. Theme switches retain the chart host; individual chart renderers may redraw rather than interpolate between styles.

## Community gallery

Browse featured and all works at `/gallery`, open a work at `/gallery/<slug>`, or submit at `/gallery/contribute`. Each page has a matching `/zh` route. Works can be charts, insight cards, analysis reports, or dashboards. `/examples` remains the SDK example library.

Each work lives in `content/gallery/cases/<stable-slug>/index.tsx`, exporting a literal `metadata` object and a default React component. A single file can include state, data, chart configuration, layout, and styles; larger works may split local files. There is no separate ID or schema version. See [the contribution guide and official examples](content/gallery/README.md).

`predev` and `prebuild` discover work directories, validate metadata, and generate an ignored registry. Metadata is parsed without executing the work, so a single-file client component can export metadata and use hooks. Contributors do not edit routes, registry arrays, filters, or the sitemap. After adding a directory or editing metadata during development, restart the dev server. `pnpm gallery:generate` regenerates the catalog explicitly.

Optional `content/gallery/collections/*.json` manifests reference work slugs and curate featured works. Each collection lists its works at `/gallery/collections/<slug>`, including SEE Conf at `/gallery/collections/seeconf-2026`.

The featured wall, previews, and searchable grid use generated WebP thumbnails; detail pages render the complete work component. The grid loads cards in batches and includes a directory for browsing without JavaScript. `pnpm dev` reuses existing thumbnails and shows placeholders when none are available. Run `pnpm gallery:previews` to refresh images using Chromium; production builds do this automatically. Generated assets are ignored, cached by source hash, and included in the static export. See the contribution guide for browser setup and capture policy. The report and interactive dashboard demos under `content/gallery/cases/demo-*` show different layouts using the same metadata contract.

SEE Conf entries call one shared activity renderer, keeping all ten poster compositions, themes, insights, decorations, source labels, and signatures. These are internal shared components, not a public template registry. Posters use measured natural heights; generated images preserve the complete poster and signature. Historical text stays in its original language; shared `LiveChart` also supports `translateInput={false}` for community work.

Each SEE Conf entry owns its saved rendering data in `content/gallery/cases/<slug>/data.json`. The collection manifest only describes the event and references works. [Source notes and licenses](public/gallery/seeconf-2026/sources.md) remain available. Work images are generated, never manually submitted or committed. The booth's 100+ collection target is not the 77 works in this export.

Run `pnpm check:gallery`, `pnpm check:docs`, and `pnpm check:i18n`; after building, run `pnpm check:gallery --export` and `pnpm check:i18n --export`. Gallery CI runs on fork PRs without deployment secrets. The existing Surge deployment step is limited to same-repository PRs; external contributors still receive build and validation checks.
