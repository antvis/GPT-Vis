import assert from 'node:assert/strict';
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { readCatalog, readEntry } from './gallery-catalog.mjs';
import { galleryPreviewKeys } from './gallery-preview-keys.mjs';

const site = resolve(import.meta.dirname, '..');
const catalog = readCatalog(join(site, 'content/gallery'));
const bySlug = new Map(catalog.entries.map((entry) => [entry.slug, entry]));
const root = join(site, 'public/gallery/seeconf-2026');
const works = catalog.entries
  .filter(({ slug }) => slug.startsWith('seeconf-2026-'))
  .map(({ slug }) =>
    JSON.parse(readFileSync(join(site, 'content/gallery/cases', slug, 'data.json'), 'utf8')),
  );
assert.equal(works.length, 77);
assert.equal(new Set(works.map((work) => work.id)).size, 77);
assert.equal(new Set(works.map((work) => work.content.layoutId)).size, 10);
assert.equal(new Set(works.map((work) => work.content.themeId)).size, 10);
assert.equal(new Set(works.map((work) => work.content.datasetId)).size, 8);
assert.equal(new Set(works.map((work) => work.content.visualization.chartType)).size, 13);
assert.ok(
  !readdirSync(root, { recursive: true }).some(
    (file) => !String(file).startsWith('materials/') && /\.(png|webp)$/i.test(file),
  ),
  'Do not commit artwork screenshots.',
);
for (const work of works) {
  assert.equal(work.content.visualization.chartType, work.content.visualization.config.type);
  assert.match(work.createdAt, /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/);
  const entry = bySlug.get('seeconf-2026-' + work.id);
  assert.ok(entry, 'Missing work entry: ' + work.id);
  assert.equal(entry.title, work.content.title);
  assert.equal(entry.author.name, work.authorName);
  assert.ok(!Object.hasOwn(entry, 'type'));
  assert.equal(entry.sources[0].label, work.content.sourceLabel);
}
const collection = catalog.collections.find((item) => item.slug === 'seeconf-2026');
assert.equal(collection.cases.length, 77);
const sources = readFileSync(join(root, 'sources.md'), 'utf8');
assert.ok(sources.includes('https://opendatacommons.org/licenses/odbl/1-0/'));
assert.ok(sources.includes('https://opendatacommons.org/licenses/dbcl/1-0/'));

// Verify the contribution boundary without importing or executing any case code.
const fixture = mkdtempSync(join(tmpdir(), 'gptvis-gallery-contract-'));
try {
  mkdirSync(join(fixture, 'cases/sample'), { recursive: true });
  mkdirSync(join(fixture, 'collections'));
  const file = join(fixture, 'cases/sample/index.tsx');
  const metadata = {
    title: 'Sample',
    description: 'A complete work',
    author: { name: 'Contributor' },
    sources: [{ label: 'Synthetic data' }],
  };
  const write = (value, component = 'export default function Work() { return <article />; }') =>
    writeFileSync(
      file,
      "'use client';\nimport './styles.css';\nthrow new Error('Never execute case code while reading metadata');\nexport const metadata = " +
        JSON.stringify(value) +
        ' satisfies GalleryMetadata;\n' +
        component,
    );
  write(metadata);
  const minimal = readEntry(file, 'sample');
  assert.equal(minimal.title, metadata.title);
  assert.equal(minimal.slug, 'sample');
  assert.equal(minimal.href, '/gallery/sample');
  assert.ok(!Object.hasOwn(minimal, 'type'));
  assert.ok(!Object.hasOwn(minimal, 'tags'));
  write({ ...metadata, locale: 'en' });
  assert.equal(readEntry(file, 'sample').locale, 'en');
  write({ ...metadata, locale: 'fr' });
  assert.throws(() => readEntry(file, 'sample'), /locale must be/);
  for (const field of ['title', 'description', 'author', 'sources']) {
    const incomplete = { ...metadata };
    delete incomplete[field];
    write(incomplete);
    assert.throws(() => readEntry(file, 'sample'));
  }
  write({ ...metadata, sources: [] });
  assert.throws(() => readEntry(file, 'sample'), /at least one source/);
  write({ ...metadata, author: { name: 'Contributor', url: 'javascript:alert(1)' } });
  assert.throws(() => readEntry(file, 'sample'), /http\(s\) URL/);
  write({ ...metadata, type: 'report' });
  assert.throws(() => readEntry(file, 'sample'), /unknown metadata field: type/);
  write(metadata, '');
  assert.throws(() => readEntry(file, 'sample'), /default React component/);
  write(metadata);
  assert.throws(() => readEntry(file, 'Not A Slug'), /directory name/);
  for (const slug of ['collections', 'contribute'])
    assert.throws(() => readEntry(file, slug), /reserved work slug/);
  writeFileSync(
    file,
    'export const metadata = getMetadata(); export default function Work() { return null; }',
  );
  assert.throws(() => readEntry(file, 'sample'), /static object literal/);
  write(metadata);
  writeFileSync(
    join(fixture, 'collections/event.json'),
    JSON.stringify({ title: 'Event', description: 'A collection', cases: ['missing'] }),
  );
  assert.throws(() => readCatalog(fixture), /unknown case/);
  writeFileSync(
    join(fixture, 'collections/event.json'),
    JSON.stringify({ title: 'Event', description: 'A collection', cases: ['sample'] }),
  );
  assert.equal(readCatalog(fixture).entries.length, 1);
} finally {
  rmSync(fixture, { recursive: true, force: true });
}
console.log(
  'Contract: minimal metadata without work types, single-file client entries, static metadata, URLs, slugs, and collection references.',
);
console.log(
  'SEE Conf: 77 independent entries, 10 layouts, 10 themes, 13 chart types; original attribution and local rendering data.',
);

if (!process.argv.includes('--export')) {
  const root = mkdtempSync(join(tmpdir(), 'gptvis-gallery-previews-'));
  try {
    const fakeSite = join(root, 'site');
    function write(path, value = '') {
      const file = join(fakeSite, path);
      mkdirSync(dirname(file), { recursive: true });
      writeFileSync(file, value);
    }
    for (const path of [
      'app/globals.css',
      'app/gallery/gallery.module.css',
      'app/components/I18nProvider.tsx',
      'next.config.ts',
      'postcss.config.mjs',
      'tsconfig.json',
      'package.json',
      'pnpm-lock.yaml',
      '../package.json',
      '../pnpm-lock.yaml',
      'scripts/gallery-preview-keys.mjs',
      'scripts/generate-gallery-previews.mjs',
    ])
      write(path);
    const themes = '../src/theme/presets.ts';
    write('../src/index.ts', "export { THEME_PRESETS } from './theme/presets';");
    write(themes, "export const THEME_PRESETS = [{ id: 'ink', radius: 1 }, { id: 'sand' }];");
    write('messages/zh.json', '{"Home":"首页","Chart":"图表"}');
    write('public/alpha.svg', '<svg/>');
    const cases = 'content/gallery/cases';
    write(`${cases}/alpha/index.tsx`, "import './chart'; export const image = '/alpha.svg';");
    write(`${cases}/alpha/chart.ts`, "import('@antv/gpt-vis'); export const theme = 'ink';");
    write(`${cases}/beta/index.tsx`, "import('@antv/gpt-vis'); export const theme = 'sand';");
    write(`${cases}/gamma/index.tsx`, "import('@antv/gpt-vis'); export const title = 'Chart';");
    const entries = ['alpha', 'beta', 'gamma'].map((slug) => ({ slug }));
    let previous = await galleryPreviewKeys(fakeSite, entries);
    async function expectChanges(expected) {
      const current = await galleryPreviewKeys(fakeSite, entries);
      assert.deepEqual(
        [...current].filter(([slug, key]) => previous.get(slug) !== key).map(([slug]) => slug),
        expected,
      );
      previous = current;
    }
    write('app/(zh)/zh/page.tsx', 'export const metadata = { title: "New home title" };');
    write('messages/zh.json', '{"Home":"新首页","Chart":"图表"}');
    await expectChanges([]);
    write(
      `${cases}/alpha/chart.ts`,
      "import('@antv/gpt-vis'); export const theme = 'ink', count = 2;",
    );
    await expectChanges(['alpha']);
    write('public/alpha.svg', '<svg width="1"/>');
    await expectChanges(['alpha']);
    write(themes, "export const THEME_PRESETS = [{ id: 'ink', radius: 2 }, { id: 'sand' }];");
    await expectChanges(['alpha']);
    write('messages/zh.json', '{"Home":"新首页","Chart":"统计图"}');
    await expectChanges(['gamma']);
    write('app/globals.css', 'body { color: red; }');
    await expectChanges(['alpha', 'beta', 'gamma']);
    console.log('Gallery preview cache: per-work imports, themes, translations and shared styles.');
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

if (process.argv.includes('--export')) {
  const out = join(site, 'out');
  const thumbnails = JSON.parse(
    readFileSync(join(site, '.cache/gallery-previews.json'), 'utf8'),
  );
  assert.throws(() => readFileSync(join(out, 'gallery/previews/manifest.json')), /ENOENT/);
  for (const entry of catalog.entries) {
    const thumbnail = thumbnails[entry.slug];
    assert.ok(thumbnail, 'Missing generated preview: ' + entry.slug);
    assert.ok(thumbnail.width >= 100 && thumbnail.height >= 100);
    assert.ok(readFileSync(join(out, thumbnail.src)).length > 1000);
  }
  for (const name of ['works.json', 'datasets/china-market-drink-labels.json']) {
    assert.throws(() => readFileSync(join(out, 'gallery/seeconf-2026', name)), /ENOENT/);
  }

  const sitemap = readFileSync(join(out, 'sitemap.xml'), 'utf8');
  const escape = (text) =>
    text
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#x27;');
  const canonical = (html) => html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
  for (const prefix of ['', '/zh']) {
    assert.ok(!existsSync(join(out, prefix, 'showcase.html')));
    assert.ok(!existsSync(join(out, prefix, 'showcase')));
    const browsePage = (path, slugs) => {
      const html = readFileSync(join(out, path + '.html'), 'utf8');
      assert.equal(canonical(html), 'https://gpt-vis.antv.vision' + path);
      assert.ok(sitemap.includes('https://gpt-vis.antv.vision' + path + '</loc>'));
      assert.ok(html.includes('href="#artworks-heading"'));
      assert.ok(html.includes('id="artworks-heading"'));
      for (const slug of slugs)
        assert.ok(
          html.includes('href="' + prefix + bySlug.get(slug).href + '"'),
          'Work must be linked from ' + path + ': ' + slug,
        );
      return html;
    };
    for (const entry of catalog.entries) {
      const path = prefix + entry.href;
      const html = readFileSync(join(out, path + '.html'), 'utf8');
      const contentLocale = entry.locale ?? 'zh';
      const contentPrefix = contentLocale === 'zh' ? '/zh' : '';
      const canonicalUrl = 'https://gpt-vis.antv.vision' + contentPrefix + entry.href;
      assert.equal(canonical(html), canonicalUrl, path);
      const shareImage = 'https://gpt-vis.antv.vision' + thumbnails[entry.slug].src;
      assert.equal(html.match(/<meta property="og:image" content="([^"]+)"/)?.[1], shareImage, path);
      assert.equal(html.match(/<meta name="twitter:image" content="([^"]+)"/)?.[1], shareImage, path);
      const url = 'https://gpt-vis.antv.vision' + path;
      assert.equal(sitemap.includes(`<loc>${url}</loc>`), url === canonicalUrl, path);
      assert.ok(!sitemap.includes(`href="${url}"`), `Unexpected sitemap alternate: ${path}`);
      assert.equal(html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/)?.[1], escape(entry.title), path);
      assert.ok(html.includes(escape(entry.author.name)));
      assert.ok(
        html.includes('>' + escape(entry.description) + '</p>'),
        'Visible work introduction',
      );
      assert.ok(html.includes('data-gallery-work="' + entry.slug + '"'));
      assert.ok(html.includes(`/site/content/gallery/cases/${entry.slug}"`), 'Work source link');
      const ld = JSON.parse(
        html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1],
      );
      assert.equal(ld.name, entry.title);
      assert.equal(ld['@type'], 'CreativeWork');
      assert.equal(ld.creator.name, entry.author.name);
      assert.equal(ld.url, canonicalUrl);
      assert.equal(ld.inLanguage, contentLocale === 'zh' ? 'zh-CN' : 'en');
      if (['demo-community-report', 'demo-retail-dashboard'].includes(entry.slug)) {
        assert.ok(html.includes('模拟数据'));
        const charts = [...html.matchAll(/data-live-chart-state="loading"/g)].length;
        assert.ok(charts >= 4 && charts <= 6, `${entry.slug}: expected 4–6 live charts`);
        assert.ok(
          !html.includes('data-artwork-template='),
          'Community demos do not use event templates',
        );
      }
    }
    for (const event of catalog.collections) {
      const path = prefix + '/gallery/collections/' + event.slug;
      const html = browsePage(path, event.cases);
      assert.ok(html.includes('data-gallery-collection="' + event.slug + '"'));
    }
    const home = browsePage(
      prefix + '/gallery',
      catalog.entries.map(({ slug }) => slug),
    );
    assert.ok(home.includes('data-gallery-actions'));
    assert.ok(home.includes('seeconf-logo.png'));
    assert.ok(home.includes('data-work-thumbnail'));
    assert.ok(!home.includes('data-artwork-chart-state='), 'Home does not mount live charts');
    for (const work of works) {
      const href = bySlug.get('seeconf-2026-' + work.id).href;
      const html = readFileSync(join(out, prefix + href + '.html'), 'utf8');
      assert.ok(!html.includes('id="config-heading"'));
      assert.ok(html.includes(escape(work.content.question)));
      assert.ok(html.includes(escape(work.content.sourceLabel)));
      assert.ok(html.includes('data-artwork-template="' + work.content.layoutId + '"'));
      assert.ok(
        html.includes('class="artwork-creator-name">' + escape(work.authorName) + '</strong>'),
      );
      assert.ok(!html.match(/(?:src|href)="[^"]*gallery\/seeconf-2026\/\d+\.(png|webp)/));
      assert.ok(!html.includes('src="https://sive.antv.antgroup.com'));
    }
  }
  console.log(
    'Export: bilingual work pages, linked gallery and collection entries, original posters and signatures.',
  );
}
