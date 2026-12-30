import { readFile, writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

const repository = 'antvis/GPT-Vis';
const output = new URL('../public/github-stats.json', import.meta.url);
const isCount = (value) => Number.isSafeInteger(value) && value >= 0;

async function readJson(file) {
  try {
    return JSON.parse(await readFile(file, 'utf8'));
  } catch {
    return null;
  }
}

function snapshot(data) {
  if (data?.full_name !== repository) return null;
  const { stargazers_count: stars, forks_count: forks } = data;
  if (!isCount(stars) || !isCount(forks)) return null;
  return { stars, forks, date: new Date().toISOString().slice(0, 10) };
}

function cached(stats) {
  if (!isCount(stats?.stars) || !isCount(stats?.forks) || !/^\d{4}-\d{2}-\d{2}$/.test(stats.date))
    return null;
  return { stars: stats.stars, forks: stats.forks, date: stats.date };
}

export async function resolveStats({ event, previous, request = fetch }) {
  // Push and pull request events normally include both counters, even on a clean runner.
  const fromEvent = snapshot(event?.repository);
  if (fromEvent) return fromEvent;

  async function get(url) {
    try {
      const response = await request(url, { signal: AbortSignal.timeout(4000) });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return await response.json();
    } catch (error) {
      console.warn(`Could not load ${url}: ${error.message}`);
      return null;
    }
  }

  const current = snapshot(await get(`https://api.github.com/repos/${repository}`));
  if (current) return current;
  // A clean build can recover the last published counts without re-dating them.
  return (
    cached(previous) ?? cached((await get('https://gpt-vis.antv.vision/github-stats.json'))?.stats)
  );
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const previous = (await readJson(output))?.stats;
  const stats = process.argv.includes('--offline')
    ? cached(previous)
    : await resolveStats({
        event: process.env.GITHUB_EVENT_PATH && (await readJson(process.env.GITHUB_EVENT_PATH)),
        previous,
      });
  await writeFile(output, JSON.stringify({ stats }));
  console.log(
    stats
      ? `GitHub snapshot (${stats.date}): ${stats.stars} stars, ${stats.forks} forks`
      : 'No GitHub snapshot available',
  );
}
