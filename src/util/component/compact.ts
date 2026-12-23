import type { CompactConfig } from '../../types';

/** Shared view defaults. Each chart owns its padding, scales and optional labels. */
export function getCompact(config?: CompactConfig) {
  if (!config) return { enabled: false, axisLabels: false, layout: {} } as const;
  return {
    enabled: true,
    axisLabels: typeof config === 'object' && config.axisLabels === true,
    layout: { title: '', legend: false, axis: false, margin: 0, animate: false },
  } as const;
}
