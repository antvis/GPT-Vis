/** Fit a padded domain while keeping tick labels at the observed extrema. */
export function getPaddedExtent(data: readonly { value: number }[]) {
  let min = Infinity;
  let max = -Infinity;
  for (const { value } of data) {
    if (!Number.isFinite(value)) continue;
    min = Math.min(min, value);
    max = Math.max(max, value);
  }
  if (min > max) return;
  const span = max - min;
  const gap = span ? span / 10 : Math.abs(min) * 0.01 || 1;
  return { domain: [min - gap, max + gap], ticks: span ? [min, max] : [min] };
}

/** Keep all rows through stackY, then show points only for groups without a segment. */
export function getIsolatedPoints<T extends { group?: string; value: number }>(data: readonly T[]) {
  const counts = new Map<string | undefined, number>();
  for (const { group, value } of data) {
    if (Number.isFinite(value)) counts.set(group, (counts.get(group) ?? 0) + 1);
  }
  if (![...counts.values()].includes(1)) return;
  return {
    visibility: ({ group, value }: T) =>
      Number.isFinite(value) && counts.get(group) === 1 ? 'visible' : 'hidden',
  };
}
