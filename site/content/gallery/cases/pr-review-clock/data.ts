import sample from './sample.json';

const hour = 3_600_000;
const bands = ['不足 1 小时', '1 小时至 1 天', '1 天至 7 天', '7 天及以上', '未合并'];

function bucket(hours: number | null) {
  if (hours === null) return 4;
  if (hours < 1) return 0;
  if (hours < 24) return 1;
  if (hours < 168) return 2;
  return 3;
}

const records = sample.map(({ number, lines, createdAt, mergedAt, submitted }) => {
  const elapsed = (end: string) => (Date.parse(end) - Date.parse(createdAt)) / hour;
  const merge = mergedAt ? elapsed(mergedAt) : null;
  return {
    number,
    lines,
    merge,
    band: bucket(merge),
    reviews: submitted.length,
    first: submitted.length ? elapsed(submitted[0]) : null,
  };
});

function median(values: number[]) {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

function summarize(label: string, subset: typeof records) {
  const rows = [...subset].sort((a, b) => (b.merge ?? -1) - (a.merge ?? -1));
  const times = rows.flatMap((row) => (row.merge === null ? [] : [row.merge]));
  const reviews = rows.flatMap((row) => (row.first === null ? [] : [row.first]));
  const bars = bands.map((category, i) => ({
    category,
    value: rows.filter((row) => row.band === i).length,
  }));
  return {
    label,
    rows,
    bars,
    median: median(times),
    merged: times.length,
    withinDay: times.filter((h) => h < 24).length,
    reviewed: reviews.length,
    firstReview: median(reviews),
    early: reviews.filter((h) => h < 1).length,
  };
}

export const groups = [
  summarize('全部', records),
  summarize(
    '≤ 50 行',
    records.filter((r) => r.lines <= 50),
  ),
  summarize(
    '> 50 行',
    records.filter((r) => r.lines > 50),
  ),
];
