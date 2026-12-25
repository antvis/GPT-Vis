import { SDK_AVAILABILITY } from '../sdk-availability';

export const miniTrendOptions = [
  {
    property: 'mini',
    type: 'optional',
    valueType: 'boolean',
    description: 'Use the built-in mini chart with simplified axis labels.',
    sdkAvailability: SDK_AVAILABILITY.mini,
  },
  {
    property: 'axisYFormat',
    type: 'optional',
    valueType: 'string',
    description: 'D3 format for value axis ticks.',
  },
  {
    property: 'tooltip',
    type: 'optional',
    valueType: '{ format: string }',
    description: 'D3 number format for tooltip values.',
  },
];

type TrendMode = 'metric' | 'table' | 'detail';

function trendSample(type: 'line' | 'area', values: number[]) {
  const data = values.map((value, i) => ({
    time: `06/${String(i + 1).padStart(2, '0')}`,
    value: value / 100,
  }));
  const rows = data.map(({ time, value }) => `  - time ${time}\n    value ${value}`).join('\n');
  return {
    json: { type, mini: true, axisYFormat: '.0%', tooltip: { format: '.0%' }, data },
    dsl: `vis ${type}\nmini true\naxisYFormat ".0%"\ntooltip\n  format ".0%"\ndata\n${rows}`,
  };
}

function metric(label: string, { json: { data } }: ReturnType<typeof trendSample>) {
  const latest = data[data.length - 1];
  const previous = data[data.length - 2];
  return {
    label,
    value: `${Math.round(latest.value * 100)}%`,
    change: (latest.value / previous.value - 1) * 100,
  };
}

export function miniTrendExample(title: string, type: 'line' | 'area', mode: TrendMode) {
  // The metric, first table row and detail chart share the copyable sample.
  const sample = trendSample(type, [42, 49, 46, 55, 52, 68, 61, 58, 47, 54, 51, 63, 60, 66]);
  const { data } = sample.json;
  const id = `mini-${mode}`;
  const row = (label: string, values: number[]) => {
    const chart = trendSample(type, values);
    return { ...metric(label, chart), ...chart };
  };
  const scene =
    mode === 'table'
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
    sdkCapabilities: ['mini'] as const,
    ...sample,
    scene,
  };
}
