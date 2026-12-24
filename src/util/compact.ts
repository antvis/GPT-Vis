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
