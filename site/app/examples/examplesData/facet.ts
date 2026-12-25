import type { FacetConfig } from '../../../../src';
import { anscombeQuartet } from './anscombe';
import { appearanceOptions, titleOptions } from './chart-options';
import { iowaElectricity } from './iowa-electricity';
import { palmerPenguins } from './palmer-penguins';

const line = {
  type: 'facet',
  title: 'Iowa electricity generation (2001–2017)',
  by: 'source',
  chart: { type: 'line', axisYTitle: 'Net generation (GWh)' },
  data: iowaElectricity,
} satisfies FacetConfig;

const anscombe = {
  type: 'facet',
  title: "Anscombe's quartet",
  by: 'series',
  chart: { type: 'scatter', axisXTitle: 'X', axisYTitle: 'Y' },
  data: anscombeQuartet,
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
            property: 'type',
            type: 'required',
            valueType: 'string',
            description: 'Value must be "facet".',
          },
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
          ...titleOptions,
          ...appearanceOptions,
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
