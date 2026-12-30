import assert from 'node:assert/strict';
import test from 'node:test';
import { resolveStats } from './github-stats.mjs';

const repository = { full_name: 'antvis/GPT-Vis', stargazers_count: 1234, forks_count: 0 };
const previous = { stars: 1235, forks: 1, date: '2025-01-01' };

test('repository events take precedence without making a network request', async () => {
  let requests = 0;
  const stats = await resolveStats({ event: { repository }, previous, request: () => requests++ });
  assert.equal(requests, 0);
  assert.deepEqual(stats, { stars: 1234, forks: 0, date: new Date().toISOString().slice(0, 10) });
});

test('a fork event uses the public upstream API without credentials', async () => {
  const stats = await resolveStats({
    event: { repository: { ...repository, full_name: 'fork/GPT-Vis', forks_count: 42 } },
    request: async (url, options) => {
      assert.equal(url, 'https://api.github.com/repos/antvis/GPT-Vis');
      assert.deepEqual(Object.keys(options), ['signal']);
      return Response.json(repository);
    },
  });
  assert.equal(stats.forks, 0);
});

test('invalid or rate-limited responses preserve the original snapshot and date', async () => {
  for (const request of [
    async () => Response.json({ ...repository, forks_count: -1 }),
    async () => new Response(null, { status: 403 }),
    async () => {
      throw new Error('timeout');
    },
  ]) {
    assert.deepEqual(await resolveStats({ previous, request }), previous);
  }
});

test('a clean build recovers published counts or omits unavailable statistics', async () => {
  for (const stats of [previous, null]) {
    const request = async (url) =>
      url.endsWith('/github-stats.json') ? Response.json({ stats }) : Response.json({});
    assert.deepEqual(await resolveStats({ request }), stats);
  }
});
