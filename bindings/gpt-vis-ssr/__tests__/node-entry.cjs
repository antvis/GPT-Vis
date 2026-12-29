const assert = require('node:assert/strict');
const { test } = require('node:test');

// Run outside Jest so its asset mocks cannot hide S2 import failures.
test('loads S2 only for spreadsheets and restores Node loaders', async () => {
  const loaders = { ...require.extensions };
  const { render } = require('..');
  assert.equal(require.cache[require.resolve('@antv/s2-ssr')], undefined);

  const vis = await render({ type: 'spreadsheet', data: [{ value: 1 }] });
  vis.destroy();
  assert.deepEqual({ ...require.extensions }, loaders);
});
