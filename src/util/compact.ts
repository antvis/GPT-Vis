import type { CompactConfig } from '../types';

export type CompactMode = ReturnType<typeof getCompact>;

/** Normalize once per render. Component visibility and chart scales are not view defaults. */
export function getCompact(config?: CompactConfig) {
  if (!config) return { enabled: false, axisLabels: false, layout: {} } as const;
  return {
    enabled: true,
    axisLabels: typeof config === 'object' && config.axisLabels === true,
    layout: { margin: 0, animate: false },
  } as const;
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
