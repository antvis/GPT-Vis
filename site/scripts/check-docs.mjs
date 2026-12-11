import { readFile } from 'node:fs/promises';

const source = await readFile('app/lib/docs.ts', 'utf8');
const entries = [
  ...source.matchAll(
    /\{\s*slug:\s*'([^']+)',\s*title:\s*'([^']+)',\s*group:\s*'([^']+)',\s*description:\s*'([^']+)',?\s*\}/g,
  ),
].map(([, slug, title, group, description]) => ({ slug, title, group, description }));
if (!entries.length) throw new Error('Documentation manifest could not be read.');
const slugs = new Set(entries.map((entry) => entry.slug));
for (const locale of ['en', 'zh']) {
  for (const entry of entries) {
    const mdx = await readFile(
      `content/docs/${locale === 'zh' ? 'zh/' : ''}${entry.slug}.mdx`,
      'utf8',
    );
    const links = mdx.replaceAll('](/zh/', '](/').replaceAll('](/zh)', '](/)');
    for (const match of links.matchAll(/\]\((\/docs(?:\/[^)#\s]*)?)(?:#[^)]*)?\)/g)) {
      const slug = match[1].slice('/docs/'.length) || 'introduction';
      if (match[1] !== '/docs' && !slugs.has(slug))
        throw new Error(`Broken documentation link in ${entry.slug}: ${match[1]}`);
    }
    for (const match of links.matchAll(/\]\(\/examples\/([^)#\s]+)(?:#[^)]*)?\)/g)) {
      // Example identifiers are checked against their source definitions.
      const [id, annotation, ...extra] = match[1].split('/');
      const example = await readFile(`app/examples/examplesData/${id}.ts`, 'utf8');
      const valid = annotation
        ? id === 'annotations' && !extra.length && example.includes(`type: '${annotation}'`)
        : example.includes(`id: '${id}'`);
      if (!valid)
        throw new Error(`Unknown chart example: ${match[1]}`);
    }
  }
}
console.log(`Validated links in ${entries.length} guides per language.`);
