export type CompactMode = ReturnType<typeof getCompact>;

/** Normalize once per render. Component visibility and chart scales are not view defaults. */
export function getCompact(config?: boolean) {
  const enabled = config === true;
  return {
    enabled,
    layout(title?: string, legend?: boolean) {
      if (!enabled) return {};
      return {
        margin: 0,
        animate: false,
        ...((title || legend) && { paddingTop: 'auto' }),
      } as const;
    },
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
