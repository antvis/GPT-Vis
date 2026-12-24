import { SDK_AVAILABILITY } from '../sdk-availability';

const sdkAvailability = SDK_AVAILABILITY.compactTrends;

export const compactTrendOptions = [
  {
    property: 'compact',
    type: 'optional',
    valueType: 'boolean | { axisLabels?: boolean }',
    description:
      'Hide titles, axes and legends. Set axisLabels to show sparse time and value labels.',
    sdkAvailability,
  },
  {
    property: 'legend',
    type: 'optional',
    valueType: 'boolean',
    description: 'Show the series legend for grouped data. Hidden by default in compact mode.',
    sdkAvailability,
  },
  {
    property: 'tooltip',
    type: 'optional',
    valueType: 'boolean | { format: string }',
    description: 'Set to false to disable the tooltip, crosshair and hover marker.',
    sdkAvailability,
  },
  {
    property: 'data.valueLabel',
    type: 'optional',
    valueType: 'string',
    description: 'Display text for the tooltip and compact extrema. Keep value numeric.',
    sdkAvailability,
  },
];

// The same conversion rates make the three display modes directly comparable.
const data = [42, 49, 46, 55, 52, 68, 61, 58, 47, 54, 51, 63, 60, 66].map((value, i) => ({
  time: `06/${String(i + 1).padStart(2, '0')}`,
  value,
  valueLabel: `${value}%`,
}));
const rows = data
  .map(
    ({ time, value, valueLabel }) =>
      `  - time ${time}\n    value ${value}\n    valueLabel "${valueLabel}"`,
  )
  .join('\n');

export function compactTrendExample(
  title: string,
  type: 'line' | 'area',
  mode: 'metric' | 'static' | 'detail',
) {
  const detail = mode === 'detail';
  const interactive = mode !== 'static';
  return {
    title,
    description: title,
    sdkCapabilities: ['compactTrends'] as const,
    json: {
      type,
      compact: detail ? { axisLabels: true } : true,
      ...(!interactive && { tooltip: false }),
      data,
    },
    dsl: `vis ${type}\n${detail ? 'compact\n  axisLabels true' : 'compact true'}${interactive ? '' : '\ntooltip false'}\ndata\n${rows}`,
  };
}
