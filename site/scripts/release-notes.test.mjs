import assert from 'node:assert/strict';
import test from 'node:test';
import { createCatalog, readNotes, renderRelease, validateNotes } from './release-notes.mjs';

const notes = await readNotes('1.5.0');

test('only npm-confirmed versions are displayed and numeric versions sort newest first', () => {
  const makeNote = (version) => ({ ...notes, version });
  const registry = {
    versions: { '1.5.0': { version: '1.5.0' }, '1.10.0': { version: '1.10.0' } },
    time: { '1.5.0': '2026-12-10T03:20:09Z', '1.10.0': '2026-12-11T03:20:09Z' },
  };
  const releases = createCatalog([notes, makeNote('1.10.0'), makeNote('1.11.0')], registry);
  assert.deepEqual(
    releases.map((release) => release.version),
    ['1.10.0', '1.5.0'],
  );
  assert.equal(releases[1].publishedAt, registry.time['1.5.0']);
});

test('requires a prior stable version and complete bilingual highlights', () => {
  assert.throws(() => validateNotes(notes, '1.5.0-beta.1'), /stable version/);
  assert.throws(() => validateNotes({ ...notes, previousVersion: '1.6.0' }, '1.5.0'), /earlier/);
  assert.throws(
    () =>
      validateNotes(
        { ...notes, highlights: [{ ...notes.highlights[0], title: { en: 'Only English' } }] },
        '1.5.0',
      ),
    /bilingual/,
  );
});

test('rejects unsafe asset paths', () => {
  const image = { file: '../outside.png', alt: notes.title, width: 100, height: 100 };
  assert.throws(
    () => validateNotes({ ...notes, highlights: [{ ...notes.highlights[0], image }] }, '1.5.0'),
    /image needs/,
  );
});

test('publishes bilingual site links without allowing external or relative destinations', () => {
  const link = { path: '/gallery', label: { en: 'Open the gallery', zh: '打开作品区' } };
  const withLink = (path) => ({ ...notes, highlights: [{ ...notes.highlights[0], link: { ...link, path } }] });
  assert.match(
    renderRelease(validateNotes(withLink('/gallery'), notes.version), 'https://example.com'),
    /\[Open the gallery\]\(https:\/\/gpt-vis\.antv\.vision\/gallery\)/,
  );
  for (const path of ['//example.com', '../gallery', '/docs/../gallery']) {
    assert.throws(() => validateNotes(withLink(path), notes.version), /site-relative path/);
  }
});

test('GitHub notes use the same examples, image and migration as the website', () => {
  const image = { file: 'value-labels.png', alt: notes.title, width: 100, height: 100 };
  const body = renderRelease(
    { ...notes, highlights: [{ ...notes.highlights[0], image }] },
    'https://example.com/assets',
  );
  assert.match(body, /\/releases\/1\.5\.0#value-labels/);
  assert.match(body, /\/zh\/releases\/1\.5\.0/);
  assert.match(body, /https:\/\/example\.com\/assets\/value-labels\.png/);
  assert.ok(body.includes(notes.migration.code));
});
