import type { BulletDataItem } from './index';

type Metric = { value: number; name: string; order: number };
type Range = { from: number; to: number; name: string; rank: number };
type PreparedRow = {
  source: BulletDataItem;
  category: string;
  measures: Metric[];
  targets: Metric[];
  ranges: Range[];
};

export function prepareBulletRows(data: readonly BulletDataItem[], locale = 'en-US') {
  const localized = locale.toLowerCase().startsWith('zh');
  const measuresLabel = localized ? '实际值' : 'Actual';
  const targetsLabel = localized ? '目标' : 'Target';
  const rangesLabel = localized ? '区间' : 'Range';
  const candidates = new Map<string, PreparedRow | undefined>();

  for (const source of data) {
    if (typeof source?.category !== 'string') continue;
    const { category } = source;
    const measures = metricList(source.measures, measuresLabel);
    const targets = metricList(source.targets, targetsLabel);
    const ranges = rangeList(source.ranges, rangesLabel);
    if (!measures.length && !targets.length && !ranges.length) continue;
    // A second usable row makes the category ambiguous; later rows cannot resolve it.
    candidates.set(
      category,
      candidates.has(category) ? undefined : { source, category, measures, targets, ranges },
    );
  }

  const rows = [...candidates.values()].filter((row): row is PreparedRow => row !== undefined);
  const names = new Map(
    rows.flatMap(({ measures }) => measures.map(({ name, order }) => [order, name] as const)),
  );
  const measureNames = [...names].sort(([a], [b]) => a - b).map(([, name]) => name);
  const measures = rows.flatMap(({ category, measures }) => {
    const last = measures.at(-1);
    return last
      ? [...measures].reverse().map((item) => ({ category, count: last.order + 1, ...item }))
      : [];
  });
  const targets = rows.flatMap(({ category, targets }) =>
    targets.map((item) => ({ category, ...item, reference: item.name })),
  );
  const ranges = rows.flatMap(({ category, ranges }) =>
    ranges.map((item) => ({ category, ...item })),
  );
  const values = [
    ...measures.map(({ value }) => value),
    ...targets.map(({ value }) => value),
    ...ranges.flatMap(({ from, to }) => [from, to]),
  ];
  return { rows, measures, targets, ranges, values, measureNames };
}

function metricList(items: readonly number[] | undefined, defaultName: string): Metric[] {
  return Array.isArray(items)
    ? items.flatMap((value, order) =>
        Number.isFinite(value)
          ? [
              {
                value,
                name: order === 0 ? defaultName : `${defaultName} ${order + 1}`,
                order,
              },
            ]
          : [],
      )
    : [];
}

function rangeList(thresholds: readonly number[] | undefined, name: string): Range[] {
  if (!Array.isArray(thresholds) || !thresholds.length) return [];
  let previous = -Infinity;
  for (const value of thresholds) {
    if (!Number.isFinite(value) || value <= previous) return [];
    previous = value;
  }
  const bounds = thresholds[0] > 0 ? [0, ...thresholds] : thresholds;
  return bounds.slice(1).map((to, i) => ({
    from: bounds[i],
    to,
    name: `${name} ${i + 1}`,
    rank: i / Math.max(1, bounds.length - 2),
  }));
}
