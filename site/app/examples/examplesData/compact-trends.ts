import { SDK_AVAILABILITY } from '../sdk-availability';

const sdkAvailability = SDK_AVAILABILITY.compactTrends;

export const compactTrendOptions = [
  {
    property: 'compact',
    type: 'optional',
    valueType: 'boolean',
    description: 'Select compact defaults. Override individual options at the chart level.',
    sdkAvailability,
  },
  {
    property: 'axisXLabel',
    type: 'optional',
    valueType: 'boolean',
    description:
      'Time labels are on by default. In compact mode, set true to show the first, middle and last times.',
    sdkAvailability,
  },
  {
    property: 'axisYLabel',
    type: 'optional',
    valueType: 'boolean',
    description:
      'Value axis labels are on by default. In compact mode, set true to show the range endpoints.',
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

type TrendMode = 'metric' | 'static' | 'detail';

function trendSample(type: 'line' | 'area', mode: TrendMode, values: number[]) {
  const data = values.map((value, i) => ({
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
  const detail = mode === 'detail';
  return {
    json: {
      type,
      compact: true,
      ...(detail && { axisXLabel: true, axisYLabel: true }),
      ...(mode === 'static' && { tooltip: false }),
      data,
    },
    dsl: `vis ${type}\ncompact true${detail ? '\naxisXLabel true\naxisYLabel true' : ''}${mode === 'static' ? '\ntooltip false' : ''}\ndata\n${rows}`,
  };
}

function metric(label: string, { json: { data } }: ReturnType<typeof trendSample>) {
  const latest = data[data.length - 1];
  const previous = data[data.length - 2];
  return { label, value: latest.valueLabel, change: (latest.value / previous.value - 1) * 100 };
}

export function compactTrendExample(title: string, type: 'line' | 'area', mode: TrendMode) {
  // The metric, first table row and detail chart share the copyable sample.
  const sample = trendSample(type, mode, [42, 49, 46, 55, 52, 68, 61, 58, 47, 54, 51, 63, 60, 66]);
  const { data } = sample.json;
  const id = `compact-${mode}`;
  const row = (label: string, values: number[]) => {
    const chart = trendSample(type, 'static', values);
    return { ...metric(label, chart), ...chart };
  };
  const scene =
    mode === 'static'
      ? ({
          id,
          type: 'table',
          caption: 'Conversion rate by channel',
          columns: ['Channel', 'Rate', 'Day change', '14-day trend'],
          first: metric('Organic', sample),
          rows: [
            row('Referral', [59, 60, 57, 54, 56, 51, 53, 55, 49, 46, 48, 47, 50, 48]),
            row('Social', [25, 29, 35, 32, 27, 25, 26, 30, 28, 32, 38, 36, 35, 38]),
          ],
        } as const)
      : ({
          id,
          type: 'metric',
          layout: mode === 'metric' ? 'inline' : 'below',
          period: `${data[0].time} - ${data[data.length - 1].time}`,
          comparison: 'vs. yesterday',
          ...metric('Conversion rate', sample),
        } as const);
  return {
    title,
    description: title,
    sdkCapabilities: ['compactTrends'] as const,
    ...sample,
    scene,
  };
}
