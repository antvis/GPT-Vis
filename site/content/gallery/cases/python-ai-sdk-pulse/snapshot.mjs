import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));

const PACKAGES = [
  { name: 'openai', label: 'openai', role: '模型厂商 SDK' },
  { name: 'mcp', label: 'mcp', role: '工具协议' },
  { name: 'anthropic', label: 'anthropic', role: '模型厂商 SDK' },
  { name: 'langchain-core', label: 'langchain-core', role: '编排框架' },
  { name: 'litellm', label: 'litellm', role: '统一网关' },
  { name: 'langgraph', label: 'langgraph', role: 'Agent 图引擎' },
];

async function fetchPackage(pkg) {
  const url = `https://pypistats.org/api/packages/${pkg.name}/overall?mirrors=false`;
  const res = await fetch(url, {
    headers: { 'User-Agent': 'antvis-gpt-vis-gallery-snapshot/1.0' },
  });
  if (!res.ok) {
    throw new Error(`Failed to fetch ${pkg.name}: HTTP ${res.status}`);
  }
  const json = await res.json();
  // category === 'without_mirrors'
  const byDate = new Map();
  for (const row of json.data ?? []) {
    if (row.category !== 'without_mirrors') continue;
    byDate.set(row.date, (byDate.get(row.date) ?? 0) + Number(row.downloads));
  }
  const daily = Array.from(byDate.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, downloads]) => ({ date, downloads }));
  return { ...pkg, daily };
}

const results = await Promise.all(PACKAGES.map(fetchPackage));
const dates = results[0].daily.map((d) => d.date);
const commonDates = dates.filter((dt) =>
  results.every((r) => r.daily.some((d) => d.date === dt)),
);

const snapshot = {
  fetchedAt: new Date().toISOString().slice(0, 10),
  source: 'https://pypistats.org/api/',
  period: {
    start: commonDates[0],
    end: commonDates[commonDates.length - 1],
    days: commonDates.length,
  },
  packages: results.map((r) => {
    const map = new Map(r.daily.map((d) => [d.date, d.downloads]));
    return {
      name: r.name,
      label: r.label,
      role: r.role,
      series: commonDates.map((date) => ({
        date,
        downloads: map.get(date) ?? 0,
      })),
    };
  }),
};

const outPath = join(__dirname, 'sample.json');
writeFileSync(outPath, JSON.stringify(snapshot, null, 2) + '\n', 'utf8');
console.log(
  `Saved ${outPath} (${snapshot.packages.length} packages, ${snapshot.period.days} days: ${snapshot.period.start} ~ ${snapshot.period.end})`,
);
