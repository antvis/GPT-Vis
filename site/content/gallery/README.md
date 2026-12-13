# Contribute a GPT-Vis work

A work can be a chart, an insight card, an analysis report, or an interactive dashboard. Keep its component, data, and one preview image in the same case directory. There is no mandatory layout.

1. Create `cases/your-work-name/index.tsx`.
2. Export `metadata` and a default React component. See the [community report](cases/demo-community-report/index.tsx) and [retail dashboard](cases/demo-retail-dashboard/index.tsx) for two complete examples.
3. Save a `preview.webp` next to the entry and register the work and image in the [Gallery catalog](../../app/gallery/catalog.ts).
4. From `site/`, run `pnpm dev` and open `/gallery/your-work-name` or `/zh/gallery/your-work-name`. Check the page and preview, then submit the case directory and catalog entry together in a pull request.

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

| Field               | Required | Purpose                                                                                        |
| ------------------- | -------- | ---------------------------------------------------------------------------------------------- |
| `title`             | Yes      | Non-empty work title; detail heading, discovery, and SEO.                                      |
| `description`       | Yes      | Non-empty plain-text introduction; detail header, cards, search, and SEO.                      |
| `locale`            | No       | Work language: `zh` (default) or `en`. No translation is required.                             |
| `author.name`       | Yes      | Non-empty public author credit.                                                                |
| `author.url`        | No       | Absolute HTTP(S) author link; otherwise the credit is plain text.                              |
| `showByline`        | No       | Set to `false` to hide the detail header's source link and creator credit. Defaults to `true`. |
| `tags`              | No       | Free-form, non-empty strings for search and filtering.                                         |
| `sources`           | Yes      | At least one attribution, including for synthetic or self-authored data.                       |
| `sources[].label`   | Yes      | Non-empty source name or explanation.                                                          |
| `sources[].url`     | No       | Absolute HTTP(S) source link; otherwise the label is plain text.                               |
| `sources[].license` | No       | Non-empty license text, when supplied.                                                         |

There is no `type` enumeration, `id`, or `schemaVersion`. The site does not infer a layout from metadata. Keep the entry's metadata on the server: if the work needs `'use client'`, put the interactive component in a separate file and re-export it as the entry's default, as in the retail dashboard.

The component receives optional `locale: 'en' | 'zh'`. The detail page renders the interactive work; the gallery cards, preview dialog, and share metadata use the submitted image. For a poster, include the full design and signature. For a long report, capture a representative view where the main text and charts are readable. Keep the WebP compact and update it when the work's appearance changes. The site does not capture screenshots during development or build.

Titles, findings, source labels, and signatures are preserved in their original language. The site translates its navigation and controls, but only the URL for the work's own language is canonical and included in the sitemap. The detail page provides the main heading, description, author, source-code link, source attribution footer, and work navigation. Your component owns all content between the header and source footer. A question, insight, sidebar, configuration viewer, and poster template are not required. Keep work headings below the page's main heading, make controls keyboard accessible, scope CSS to the work, and include source attribution in the preview where appropriate. Do not repeat the metadata description or source list as separate sections unless the work needs additional context.

## Complete examples

- `cases/demo-community-report/`: a Candy Soda-style report with four charts, distinct chapters for growth and retention, reading notes, and a data appendix.
- `cases/demo-retail-dashboard/`: a Bauhaus-style operations dashboard with four charts and one set of filters for metrics, weekly series, and detail rows. The regional comparison keeps the other regions as context and highlights the selected one.

Both examples use labeled synthetic data and define a palette for their own page and charts in their respective `theme.ts`. Keep those two layers consistent in your own work; the colors and layouts themselves are not required. To start from either example, copy its directory, update the metadata and content, and replace the preview image.

## Sources and reuse

Provide at least one source. For synthetic or self-authored data, say so explicitly; an external URL is optional. Preserve dataset licenses, attribution, and any redistribution conditions. State additional source or asset licenses in the work directory. A public author name does not imply a verified GitHub identity. Do not include private data or credentials.

## Collections

Once a work is registered in the catalog, it appears in the gallery, gets a static detail route, and is included in the sitemap. No route edits are needed.

Maintainers curate optional `collections/<name>.json` files with `title`, `description`, `cases` (folder names), and optional `featured` (a subset of cases). Each collection gets a static `/gallery/collections/<name>` page that lists all its works. Do not duplicate a work to include it in another collection.

The ten SEE Conf poster compositions are shared internal components for the archived works, not a public template registry. A custom work does not automatically publish a reusable template API.

## SEE Conf migration

Each `cases/seeconf-2026-<id>/data.json` contains the saved work and all plotted records. Its `index.tsx` passes this local data to the internal activity renderer. `collections/seeconf-2026.json` stores event information and work references only. [Source notes and licenses](../../public/gallery/seeconf-2026/sources.md) remain linked from the works.
