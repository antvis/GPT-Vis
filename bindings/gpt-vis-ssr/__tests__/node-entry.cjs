const assert = require('node:assert/strict');
const { test } = require('node:test');

// Exercise the built package without Jest's asset mocks.
test('plain Node renders charts without loading S2 and scopes spreadsheet loaders', async () => {
  const { render } = require('..');
  const s2 = require.resolve('@antv/s2-ssr');

  async function checkPNG(options) {
    const vis = await render(options);
    try {
      assert.equal(vis.toBuffer().subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
    } finally {
      vis.destroy();
    }
  }

  await checkPNG({
    type: 'line',
    data: [
      { time: '2024', value: 1 },
      { time: '2025', value: 2 },
    ],
  });
  assert.equal(require.cache[s2], undefined);

  const loaders = { ...require.extensions };
  await checkPNG({ type: 'spreadsheet', data: [{ name: 'A', value: 1 }] });
  assert.deepEqual({ ...require.extensions }, loaders);
});
