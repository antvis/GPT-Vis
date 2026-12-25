import type { ConcatConfig } from '../../../../src';
import { appearanceOptions, titleOptions } from './chart-options';
import { newYorkRain, seattleRain, seattleTemperature } from './weather';

const weatherSource = {
  name: 'Vega Datasets: weather.csv',
  href: 'https://github.com/vega/vega-datasets/blob/main/data/weather.csv',
};

const independent = {
  type: 'concat',
  title: 'Seattle weather (2012–2015)',
  charts: [
    {
      type: 'column',
      title: 'Average monthly precipitation',
      axisYTitle: 'Precipitation (mm)',
      label: false,
      data: seattleRain,
    },
    {
      type: 'line',
      title: 'Average daily high by month',
      axisYTitle: 'Temperature (°C)',
      data: seattleTemperature,
    },
  ],
} satisfies ConcatConfig;

const shared = {
  type: 'concat',
  title: 'Average monthly precipitation (2012–2015)',
  shareScales: ['value'],
  charts: [
    {
      type: 'column',
      title: 'Seattle',
      axisYTitle: 'Precipitation (mm)',
      label: false,
      data: seattleRain,
    },
    {
      type: 'column',
      title: 'New York',
      axisYTitle: 'Precipitation (mm)',
      label: false,
      data: newYorkRain,
    },
  ],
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
            property: 'type',
            type: 'required',
            valueType: 'string',
            description: 'Value must be "concat".',
          },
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
          ...titleOptions,
          ...appearanceOptions,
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
