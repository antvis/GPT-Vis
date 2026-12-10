import { access, mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

const notesDirectory = new URL('../content/releases/', import.meta.url);
export const packageName = '@antv/gpt-vis';
const site = 'https://gpt-vis.antv.vision';
const stable = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;
const identifier = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const imageName = /^[a-z0-9-]+\.(?:png|webp|gif|jpe?g)$/;
const sitePath = /^\/[a-z0-9-]+(?:\/[a-z0-9-]+)*$/;
const hasText = (value) => typeof value === 'string' && value.trim().length > 0;
const bilingual = (value) => hasText(value?.en) && hasText(value?.zh);

export function compareVersions(left, right) {
  const a = left.split('.').map(BigInt);
  const b = right.split('.').map(BigInt);
  for (let i = 0; i < 3; i++) {
    if (a[i] !== b[i]) return a[i] > b[i] ? 1 : -1;
  }
  return 0;
}

export function assertVersion(version) {
  if (typeof version !== 'string' || !stable.test(version)) {
    throw new Error(`Expected an unprefixed stable version, received ${JSON.stringify(version)}`);
  }
}

export function validateNotes(notes, version) {
  assertVersion(version);
  if (
    notes?.version !== version ||
    typeof notes.previousVersion !== 'string' ||
    !stable.test(notes.previousVersion) ||
    compareVersions(notes.previousVersion, version) >= 0
  ) {
    throw new Error(`${version}: select an earlier stable previousVersion and match the filename`);
  }
  if (
    !bilingual(notes.title) ||
    !bilingual(notes.summary) ||
    !notes.highlights?.length ||
    !Array.isArray(notes.highlights)
  ) {
    throw new Error(
      `${version}: bilingual title, summary, and at least one highlight are required`,
    );
  }
  const ids = new Set();
  for (const item of notes.highlights) {
    if (
      !identifier.test(item?.id ?? '') ||
      ids.has(item.id) ||
      !bilingual(item.title) ||
      !bilingual(item.description)
    ) {
      throw new Error(
        `${version}: each highlight needs a unique id, bilingual title and description`,
      );
    }
    ids.add(item.id);
    if (item.example !== undefined && !hasText(item.example?.type)) {
      throw new Error(`${version}/${item.id}: example must be a chart configuration with a type`);
    }
    if (
      item.link !== undefined &&
      (typeof item.link?.path !== 'string' ||
        !sitePath.test(item.link.path) ||
        !bilingual(item.link.label))
    ) {
      throw new Error(`${version}/${item.id}: link needs a site-relative path and bilingual label`);
    }
    if (
      item.image !== undefined &&
      (!imageName.test(item.image?.file ?? '') ||
        !bilingual(item.image.alt) ||
        ![item.image.width, item.image.height].every((n) => Number.isInteger(n) && n > 0))
    ) {
      throw new Error(
        `${version}/${item.id}: image needs a filename, dimensions and bilingual alt text`,
      );
    }
  }
  if (
    notes.migration !== undefined &&
    (!bilingual(notes.migration?.description) ||
      (notes.migration.code !== undefined && !hasText(notes.migration.code)))
  ) {
    throw new Error(
      `${version}: migration needs a bilingual description and optional TypeScript code`,
    );
  }
  return notes;
}

export async function readNotes(version) {
  assertVersion(version);
  const notes = validateNotes(
    JSON.parse(await readFile(new URL(`${version}.json`, notesDirectory), 'utf8')),
    version,
  );
  for (const { image } of notes.highlights) {
    if (image)
      await access(new URL(`../public/releases/${version}/${image.file}`, import.meta.url));
  }
  return notes;
}

export async function readRegistry() {
  const response = await fetch('https://registry.npmjs.org/@antv%2Fgpt-vis', {
    headers: { 'Cache-Control': 'no-cache' },
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) throw new Error(`npm registry: HTTP ${response.status}`);
  return response.json();
}

export function publishedDate(registry, version) {
  const value = registry.time?.[version];
  return registry.versions?.[version]?.version === version &&
    hasText(value) &&
    Number.isFinite(Date.parse(value))
    ? value
    : undefined;
}

export function createCatalog(notes, registry) {
  return notes
    .flatMap((note) => {
      const publishedAt = publishedDate(registry, note.version);
      return publishedAt ? [{ ...note, publishedAt }] : [];
    })
    .sort((a, b) => compareVersions(b.version, a.version));
}

export function renderRelease(notes, assetBase) {
  const path = `/releases/${notes.version}`;
  const content = [
    notes.summary.en,
    '',
    `[Interactive examples](${site}${path}) | [中文更新说明](${site}/zh${path})`,
  ];
  for (const { id, title, description, image, example, link } of notes.highlights) {
    content.push('', `## ${title.en}`, '', description.en);
    if (image) content.push('', `![${image.alt.en}](${assetBase}/${image.file})`);
    if (example) content.push('', `[Open the chart and code](${site}${path}#${id})`);
    if (link) content.push('', `[${link.label.en}](${site}${link.path})`);
  }
  if (notes.migration) {
    content.push('', '## Migration', '', notes.migration.description.en);
    if (notes.migration.code) content.push('', '```ts', notes.migration.code, '```');
  }
  return content.join('\n');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [, , command, version] = process.argv;
  if (command === 'check') {
    await readNotes(version);
    console.log(`Release notes validated for ${version}`);
  } else if (command === 'catalog') {
    const files = (await readdir(notesDirectory)).filter((file) => file.endsWith('.json'));
    const [notes, registry] = await Promise.all([
      Promise.all(files.map((file) => readNotes(file.slice(0, -5)))),
      readRegistry(),
    ]);
    const generated = new URL('../.generated/', import.meta.url);
    await mkdir(generated, { recursive: true });
    const published = createCatalog(notes, registry);
    await writeFile(new URL('releases.json', generated), JSON.stringify(published));
    console.log(`Prepared ${published.length} npm-confirmed release page(s)`);
  } else {
    throw new Error('Usage: release-notes.mjs check VERSION | catalog');
  }
}
