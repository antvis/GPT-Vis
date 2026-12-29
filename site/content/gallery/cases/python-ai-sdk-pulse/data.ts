import snapshot from './sample.json';

export type PackageName = (typeof snapshot.packages)[number]['name'];

export interface PackageSummary {
  name: string;
  label: string;
  role: string;
  color: string;
  first30M: number;
  last30M: number;
  growthPct: number;
  sepToDecGrowthPct: number;
  totalM: number;
  weekdayAvgM: number;
  weekendAvgM: number;
  weekdayRatio: number;
  peakDate: string;
  peakM: number;
}

export interface LinePoint {
  time: string;
  value: number;
  group: string;
}

export interface BarPoint {
  category: string;
  value: number;
  group?: string;
}

const COLORS: Record<string, string> = {
  openai: '#1d4ed8',
  mcp: '#dc2626',
  anthropic: '#0f766e',
  'langchain-core': '#d97706',
  litellm: '#475569',
  langgraph: '#7c3aed',
};

export const period = snapshot.period;
export const fetchedAt = snapshot.fetchedAt;

function round(n: number, digits = 1): number {
  const f = 10 ** digits;
  return Math.round(n * f) / f;
}

export const summaries: PackageSummary[] = snapshot.packages.map((pkg) => {
  const series = pkg.series;
  const first30 = series.slice(0, 30).reduce((s, d) => s + d.downloads, 0);
  const last30 = series.slice(-30).reduce((s, d) => s + d.downloads, 0);
  const sep = series.filter((d) => d.date >= '2026-09-01' && d.date <= '2026-09-30');
  const sepSum = sep.reduce((s, d) => s + d.downloads, 0);
  const total = series.reduce((s, d) => s + d.downloads, 0);

  const wd = series.filter((d) => {
    const day = new Date(d.date + 'T00:00:00Z').getUTCDay();
    return day >= 1 && day <= 5;
  });
  const we = series.filter((d) => {
    const day = new Date(d.date + 'T00:00:00Z').getUTCDay();
    return day === 0 || day === 6;
  });
  const wdAvg = wd.reduce((s, d) => s + d.downloads, 0) / Math.max(1, wd.length);
  const weAvg = we.reduce((s, d) => s + d.downloads, 0) / Math.max(1, we.length);

  let peak = series[0];
  for (const d of series) {
    if (d.downloads > peak.downloads) peak = d;
  }

  return {
    name: pkg.name,
    label: pkg.label,
    role: pkg.role,
    color: COLORS[pkg.name] ?? '#1a1d24',
    first30M: round(first30 / 1e6, 1),
    last30M: round(last30 / 1e6, 1),
    growthPct: round(((last30 - first30) / first30) * 100, 1),
    sepToDecGrowthPct: round(((last30 - sepSum) / sepSum) * 100, 1),
    totalM: round(total / 1e6, 1),
    weekdayAvgM: round(wdAvg / 1e6, 2),
    weekendAvgM: round(weAvg / 1e6, 2),
    weekdayRatio: round(wdAvg / weAvg, 2),
    peakDate: peak.date,
    peakM: round(peak.downloads / 1e6, 1),
  };
});

export interface FlipRow {
  date: string;
  mcpM: number;
  openaiM: number;
  diffM: number;
}

export const mcpFlipRows: FlipRow[] = (() => {
  const oai = snapshot.packages.find((p) => p.name === 'openai');
  const mcp = snapshot.packages.find((p) => p.name === 'mcp');
  if (!oai || !mcp) return [];
  return mcp.series
    .map((d, i) => {
      const oaiDl = oai.series[i]?.downloads ?? Infinity;
      return { date: d.date, mcpDl: d.downloads, oaiDl };
    })
    .filter((r) => r.mcpDl > r.oaiDl)
    .map((r) => ({
      date: r.date,
      mcpM: round(r.mcpDl / 1e6, 2),
      openaiM: round(r.oaiDl / 1e6, 2),
      diffM: round((r.mcpDl - r.oaiDl) / 1e6, 2),
    }));
})();

export const mcpFlipDates: string[] = mcpFlipRows.map((r) => r.date);

export function buildWeeklyLineData(mode: 'all' | 'steady'): LinePoint[] {
  const startCutoff = mode === 'steady' ? '2026-09-01' : '0000-00-00';
  const points: LinePoint[] = [];

  for (const pkg of snapshot.packages) {
    const filtered = pkg.series.filter((d) => d.date >= startCutoff);
    // Group into 7-day buckets labeled by bucket start MM-DD
    for (let i = 0; i < filtered.length; i += 7) {
      const bucket = filtered.slice(i, i + 7);
      if (bucket.length < 5) continue;
      const avgM = bucket.reduce((s, d) => s + d.downloads, 0) / bucket.length / 1e6;
      points.push({
        time: bucket[0].date.slice(5),
        value: round(avgM, 2),
        group: pkg.label,
      });
    }
  }
  return points;
}

export function buildGrowthBars(mode: 'all' | 'steady'): BarPoint[] {
  const rows = summaries
    .map((s) => ({
      category: s.label,
      value: mode === 'steady' ? s.sepToDecGrowthPct : s.growthPct,
    }))
    .sort((a, b) => b.value - a.value);
  return rows;
}

export const weekdayRatioBars: BarPoint[] = [...summaries]
  .sort((a, b) => b.weekdayRatio - a.weekdayRatio)
  .map((s) => ({
    category: s.label,
    value: s.weekdayRatio,
  }));

export const packagePalette: string[] = snapshot.packages.map((p) => COLORS[p.name] ?? '#1a1d24');
