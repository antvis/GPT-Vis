import { build } from 'esbuild';
import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { pathToFileURL } from 'node:url';

test('renders a spreadsheet from the bundled ESM entry with application loaders', async (t) => {
  const require = createRequire(import.meta.url);
  const root = dirname(require.resolve('../package.json'));
  const dir = await mkdtemp(join(root, '.esm-test-'));
  const outfile = join(dir, 'entry.mjs');
  t.after(() => rm(dir, { recursive: true, force: true }));

  // A direct Node import would exercise the CommonJS entry instead of module.
  await build({
    absWorkingDir: root,
    entryPoints: [require('../package.json').module],
    bundle: true,
    platform: 'node',
    external: ['@antv/*-ssr', 'canvas'],
    format: 'esm',
    outfile,
  });

  for (const ext of ['.css', '.less', '.svg']) require.extensions[ext] = () => {};
  const loaders = { ...require.extensions };
  const { render } = await import(pathToFileURL(outfile));
  assert.equal(require.cache[require.resolve('@antv/s2-ssr')], undefined);
  const vis = await render({ type: 'spreadsheet', data: [{ value: 1 }] });
  t.after(() => vis.destroy());
  assert.ok(vis.toBuffer().length > 0);
  assert.deepEqual({ ...require.extensions }, loaders);
});
