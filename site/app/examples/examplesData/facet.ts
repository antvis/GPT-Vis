import type { FacetConfig } from '../../../../src';
import { palmerPenguins } from './palmer-penguins';

const line = {
  type: 'facet',
  title: 'Iowa electricity generation (2001–2017)',
  by: 'source',
  chart: { type: 'line', axisYTitle: 'Net generation (GWh)' },
  data: (
    [
      [
        'Fossil Fuels',
        [
          35361, 35991, 36234, 36205, 36883, 37014, 41389, 42734, 38620, 42750, 39361, 37379, 34873,
          35250, 32319, 28437, 29329,
        ],
      ],
      [
        'Nuclear Energy',
        [
          3853, 4574, 3988, 4929, 4538, 5095, 4519, 5282, 4679, 4451, 5215, 4347, 5321, 4152, 5243,
          4703, 5214,
        ],
      ],
      [
        'Renewables',
        [
          1437, 1963, 1885, 2102, 2724, 3364, 3870, 5070, 8560, 10308, 11795, 14949, 16476, 17452,
          19091, 21241, 21933,
        ],
      ],
    ] as const
  ).flatMap(([source, values]) =>
    values.map((value, index) => ({ source, time: 2001 + index, value })),
  ),
} satisfies FacetConfig;

const anscombe = {
  type: 'facet',
  title: "Anscombe's quartet",
  by: 'series',
  chart: { type: 'scatter', axisXTitle: 'X', axisYTitle: 'Y' },
  data: Object.entries({
    I: [
      [10, 8.04],
      [8, 6.95],
      [13, 7.58],
      [9, 8.81],
      [11, 8.33],
      [14, 9.96],
      [6, 7.24],
      [4, 4.26],
      [12, 10.84],
      [7, 4.81],
      [5, 5.68],
    ],
    II: [
      [10, 9.14],
      [8, 8.14],
      [13, 8.74],
      [9, 8.77],
      [11, 9.26],
      [14, 8.1],
      [6, 6.13],
      [4, 3.1],
      [12, 9.13],
      [7, 7.26],
      [5, 4.74],
    ],
    III: [
      [10, 7.46],
      [8, 6.77],
      [13, 12.74],
      [9, 7.11],
      [11, 7.81],
      [14, 8.84],
      [6, 6.08],
      [4, 5.39],
      [12, 8.15],
      [7, 6.42],
      [5, 5.73],
    ],
    IV: [
      [8, 6.58],
      [8, 5.76],
      [8, 7.71],
      [8, 8.84],
      [8, 8.47],
      [8, 7.04],
      [8, 5.25],
      [19, 12.5],
      [8, 5.56],
      [8, 7.91],
      [8, 6.89],
    ],
  }).flatMap(([series, pairs]) => pairs.map(([x, y]) => ({ series, x, y }))),
} satisfies FacetConfig;

const penguins = {
  type: 'facet',
  title: 'Palmer penguins (2009)',
  by: 'group',
  includeOverall: true,
  chart: { type: 'scatter', axisXTitle: 'Bill length (mm)', axisYTitle: 'Flipper length (mm)' },
  data: palmerPenguins.map(({ x, y, group }) => ({ x, y, group })),
} satisfies FacetConfig;

export const facetData = {
  id: 'facet',
  name: 'Chart Faceting',
  galleryDsl: undefined,
  galleryJson: { ...line, data: line.data.filter(({ source }) => source !== 'Nuclear Energy') },
  description:
    'Split one dataset by a field and apply the same chart template and axes to each group.',
  knowledge: {
    useCases: [
      'Compare trends across categories on the same axes.',
      'Compare the full sample with its subgroups.',
    ],
    config: [
      {
        name: 'Configuration Options',
        config: [
          {
            property: 'by',
            type: 'required',
            valueType: 'string',
            description: 'Field containing a nonblank facet label on every row.',
          },
          {
            property: 'chart',
            type: 'required',
            valueType: 'Chart',
            description: 'One bar, column, line, area, or scatter template without title or data.',
          },
          {
            property: 'data',
            type: 'required',
            valueType: 'Object[]',
            description: 'Source rows for all panels.',
          },
          {
            property: 'includeOverall',
            type: 'optional',
            valueType: 'boolean',
            description:
              'When chart.type is scatter, show the unaggregated full sample in the first panel.',
          },
        ],
      },
    ],
  },
  examples: [
    {
      title: 'Iowa electricity by energy source',
      json: line,
      sdkCapabilities: ['panels'] as const,
      dsl: undefined,
      context: {
        summary:
          'How much did renewables catch up to fossil fuels? Compare reported annual net generation in gigawatt-hours across three energy sources, without rescaling each trend.',
        source: {
          name: 'Vega Datasets: iowa-electricity.csv',
          href: 'https://github.com/vega/vega-datasets/blob/main/data/iowa-electricity.csv',
        },
      },
    },
    {
      title: "Anscombe's quartet: similar statistics, different shapes",
      json: anscombe,
      sdkCapabilities: ['panels'] as const,
      dsl: undefined,
      context: {
        summary:
          'Four datasets of 11 points have nearly identical summary statistics, but shared axes reveal a curve and influential outliers. The original points are shown without fitting.',
        source: {
          name: 'Vega Datasets: anscombe.json',
          href: 'https://github.com/vega/vega-datasets/blob/main/data/anscombe.json',
        },
      },
    },
    {
      title: 'Palmer penguins: overall and by species',
      json: penguins,
      sdkCapabilities: ['panels'] as const,
      dsl: undefined,
      context: {
        summary:
          'Do longer bills go with longer flippers within each species? Compare the pooled scatterplot with each species on the same axes. Each point is one penguin from the 2009 sample.',
        source: { name: 'Palmer Penguins', href: 'https://allisonhorst.github.io/palmerpenguins/' },
      },
    },
  ],
};
