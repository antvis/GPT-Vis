import type { ConcatConfig } from '../../../../src';

// Monthly summaries of the daily 2012–2015 observations in Vega Datasets' weather.csv.
const weatherSource = {
  name: 'Vega Datasets: weather.csv',
  href: 'https://github.com/vega/vega-datasets/blob/main/data/weather.csv',
};
const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const seattleRain = [116.5, 105.5, 151.6, 93.9, 51.9, 33.2, 12.1, 40.9, 58.9, 125.9, 160.6, 155.7];
const newYorkRain = [82, 69.5, 80, 84.8, 96.5, 142.5, 69.6, 92.9, 63.5, 66.4, 62.1, 135.1];
const seattleTemperature = [8.2, 9.9, 12.4, 15, 19.3, 22.4, 26, 26.1, 21.9, 16.4, 11, 8.2];

function precipitation(title: string, monthly: number[]) {
  return {
    type: 'column' as const,
    title,
    axisYTitle: 'Precipitation (mm)',
    label: false,
    data: months.map((category, index) => ({ category, value: monthly[index] })),
  };
}

const independent = {
  type: 'concat',
  title: 'Seattle weather (2012–2015)',
  charts: [
    precipitation('Average monthly precipitation', seattleRain),
    {
      type: 'line',
      title: 'Average daily high by month',
      axisYTitle: 'Temperature (°C)',
      data: months.map((time, index) => ({ time, value: seattleTemperature[index] })),
    },
  ],
} satisfies ConcatConfig;

const shared = {
  type: 'concat',
  title: 'Average monthly precipitation (2012–2015)',
  shareScales: ['value'],
  charts: [precipitation('Seattle', seattleRain), precipitation('New York', newYorkRain)],
} satisfies ConcatConfig;

export const concatData = {
  id: 'concat',
  name: 'Chart Composition',
  galleryDsl: undefined,
  galleryJson: independent,
  description: 'Arrange complete charts together and optionally share a comparable value scale.',
  knowledge: {
    useCases: [
      'Show metrics with different units side by side.',
      'Compare an overview with a breakdown on the same scale.',
    ],
    config: [
      {
        name: 'Configuration Options',
        config: [
          {
            property: 'charts',
            type: 'required',
            valueType: 'Chart[]',
            description:
              'Each child has its own data and can be a bar, column, line, area, scatter, or pie chart.',
          },
          {
            property: 'shareScales',
            type: 'optional',
            valueType: '["value"]',
            description:
              'Share the value scale across bar, column, line, or area panels. Omit for independent scales.',
          },
        ],
      },
    ],
  },
  examples: [
    {
      title: 'Seattle weather on independent axes',
      json: independent,
      sdkCapabilities: ['panels'] as const,
      dsl: undefined,
      context: {
        summary:
          'When is Seattle both warm and dry? Compare monthly precipitation totals averaged across four years with the mean daily high for each calendar month. Millimeters and degrees Celsius use separate axes.',
        source: weatherSource,
      },
    },
    {
      title: 'Seattle and New York on a shared precipitation axis',
      json: shared,
      sdkCapabilities: ['panels'] as const,
      dsl: undefined,
      context: {
        summary:
          'Seattle has a dry summer in this dataset; New York does not show the same dip. The shared millimeter scale compares monthly totals averaged across 2012–2015.',
        source: weatherSource,
      },
    },
  ],
};
