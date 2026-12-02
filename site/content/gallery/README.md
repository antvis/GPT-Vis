# Contribute a GPT-Vis work

A work can be a chart, an insight card, an analysis report, or an interactive dashboard. A single entry component can implement the entire work; split larger works into local components, styles, and data files as needed. The site generates thumbnails from the complete work; contributors do not submit screenshots or use a mandatory template.

1. Create `cases/your-work-name/index.tsx`.
2. Export a literal `metadata` object and a default React component. See the [community report](cases/demo-community-report/index.tsx) and [retail dashboard](cases/demo-retail-dashboard/index.tsx) for two complete examples.
3. From `site/`, run `pnpm check:gallery` and `pnpm dev`. Open `/gallery/your-work-name` or `/zh/gallery/your-work-name`.
4. Run `pnpm build` and `pnpm check:gallery --export`, then open a pull request with a brief description and the work’s preview path.

The folder name is the work's stable URL identifier. Use lowercase letters, digits, and hyphens. There is no separate `id` or `schemaVersion`. Keep a published folder name stable; titles and implementations can change through ordinary PRs.

## Entry contract

```tsx
import type { GalleryMetadata } from '../../types';

export const metadata = {
  title: 'Your work title',
  description: 'The question or finding that makes this work worth exploring.',
  author: { name: 'Your name', url: 'https://github.com/your-name' },
  tags: ['your-topic'],
  sources: [{ label: 'Your dataset', url: 'https://example.org/data' }],
} satisfies GalleryMetadata;

export default function Gallery() {
  return <article>{/* Your text, charts, layout, and interactions. */}</article>;
}
```

Metadata is read at build time without executing the work. Use literal values, not imported values, spreads, or function calls. Both server components and single-file `'use client'` components with hooks are supported. For charts that access `window` or `document`, initialize them in a client effect and destroy them on cleanup. The shared `LiveChart` component handles this lifecycle; use `translateInput={false}` to preserve your original labels and findings.

| Field               | Required | Purpose                                                                   |
| ------------------- | -------- | ------------------------------------------------------------------------- |
| `title`             | Yes      | Non-empty work title; detail heading, discovery, and SEO.                 |
| `description`       | Yes      | Non-empty plain-text introduction; detail header, cards, search, and SEO. |
| `locale`            | No       | Work language: `zh` (default) or `en`. No translation is required.        |
| `author.name`       | Yes      | Non-empty public author credit.                                           |
| `author.url`        | No       | Absolute HTTP(S) author link; otherwise the credit is plain text.         |
| `tags`              | No       | Free-form, non-empty strings for search and filtering.                    |
| `sources`           | Yes      | At least one attribution, including for synthetic or self-authored data.  |
| `sources[].label`   | Yes      | Non-empty source name or explanation.                                     |
| `sources[].url`     | No       | Absolute HTTP(S) source link; otherwise the label is plain text.          |
| `sources[].license` | No       | Non-empty license text, when supplied.                                    |

There is no `type` enumeration, `id`, or `schemaVersion`. The site does not infer a layout from metadata. Missing or invalid required metadata blocks catalog generation; unknown top-level metadata fields are rejected. Keep work-specific data in the component or its local files.

The component receives optional `locale: 'en' | 'zh'`. Write one complete component. The detail page renders it with its real interactions; the home, gallery, and preview dialog use an automatically generated WebP image. There is no `preview/full` contract.

`pnpm dev` starts without Chromium: it reuses existing thumbnails and shows placeholders for missing images. To refresh thumbnails after editing a work, install Chromium once with `pnpm exec playwright install chromium` (on macOS the generator can use installed Google Chrome), then run `pnpm gallery:previews`. `pnpm build` refreshes missing and outdated thumbnails automatically. `GALLERY_CHROME_PATH` can select a local Chromium executable. The generator starts and stops its own Next dev server using a separate `.next-capture` directory and waits for fonts and charts. Event posters keep their entire natural height and signature; long documents use their first 1200px. The author does not maintain a second layout. The site records each image's dimensions, so the wall shares a height while widths vary, and gallery cards keep their natural aspect ratio.

Generated images in `public/gallery/previews/` are deployed with the site, but not committed. The internal cache index is stored separately as `.cache/gallery-previews.json`. A cold cache captures every work; later builds render only works with changed inputs or missing images. The cache tracks each work's imports, shared rendering styles, and the named themes and translation keys used by the work. Keep preview inputs in static imports or local data, and reference public assets, named themes, and translation keys with literal values so changes invalidate the right thumbnails. CI restores the cache before building and only installs Chromium when a capture is needed. PR checks and Surge reuse the same static export. Failed renders block generation.

Titles, findings, source labels, and signatures are preserved in their original language. The site translates its navigation and controls, but only the URL for the work's own language is canonical and included in the sitemap. The detail page provides the main heading, description, author, source-code link, source attribution footer, and work navigation. Your component owns all content between the header and source footer. A question, insight, sidebar, configuration viewer, and poster template are not required. Keep work headings below the page's main heading, make controls keyboard accessible, scope CSS to the work, and include source attribution in the preview where appropriate. Do not repeat the metadata description or source list as separate sections unless the work needs additional context.

## Complete examples

- `cases/demo-community-report/`: a Candy Soda-style report with four charts, distinct chapters for growth and retention, reading notes, and a data appendix.
- `cases/demo-retail-dashboard/`: a Bauhaus-style operations dashboard with four charts and one set of filters for metrics, weekly series, and detail rows. The regional comparison keeps the other regions as context and highlights the selected one.

Both examples use labeled synthetic data and define a palette for their own page and charts in their respective `theme.ts`. Keep those two layers consistent in your own work; the colors and layouts themselves are not required. To start from either example, copy its directory into a new case directory, then edit its literal metadata and content. Changing directories does not require editing site routes or registries.

## Sources and reuse

Provide at least one source. For synthetic or self-authored data, say so explicitly; an external URL is optional. Preserve dataset licenses, attribution, and any redistribution conditions. State additional source or asset licenses in the work directory. A public author name does not imply a verified GitHub identity. Do not include private data or credentials.

## Collections

Standard submissions only add a directory under `cases/`; they automatically appear in the gallery, static detail routes, and sitemap. No route or registry edits are needed. Restart the dev server after adding a new work, or regenerate the catalog before restarting it.

Maintainers curate optional `collections/<name>.json` files with `title`, `description`, `cases` (folder names), and optional `featured` (a subset of cases). Each collection gets a static `/gallery/collections/<name>` page that lists all its works. Do not duplicate a work to include it in another collection.

The ten SEE Conf poster compositions are shared internal components for the archived works, not a public template registry. A custom work does not automatically publish a reusable template API.

## SEE Conf migration

Each `cases/seeconf-2026-<id>/data.json` contains the saved work and all plotted records. Its `index.tsx` passes this local data to the internal activity renderer. `collections/seeconf-2026.json` stores event information and work references only. [Source notes and licenses](../../public/gallery/seeconf-2026/sources.md) remain linked from the works.
