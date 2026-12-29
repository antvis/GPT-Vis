import type { ConcatConfig, FacetConfig } from '../../src';

export const drilldown: ConcatConfig = {
  type: 'concat',
  shareScales: ['value'],
  charts: [
    {
      type: 'bar',
      title: 'Change by region',
      axisYTitle: 'Sales change ($k)',
      data: [
        { category: 'East', value: -48 },
        { category: 'West', value: 25 },
        { category: 'North', value: -10 },
      ],
      annotations: [{ type: 'highlight', data: { category: 'East' } }],
    },
    {
      type: 'bar',
      title: 'East region by product',
      axisYTitle: 'Sales change ($k)',
      data: [
        { category: 'Online subscription', value: -43 },
        { category: 'Hardware', value: -12 },
        { category: 'Services', value: 7 },
      ],
    },
  ],
};

export const strata: FacetConfig = {
  type: 'facet',
  by: 'group',
  includeOverall: true,
  chart: { type: 'scatter', axisXTitle: 'Discount (%)', axisYTitle: 'Units sold' },
  data: [
    { group: 'East', x: 1, y: 38 },
    { group: 'East', x: 2, y: 43 },
    { group: 'East', x: 3.5, y: 48 },
    { group: 'East', x: 4, y: 52 },
    { group: 'West', x: 3, y: 24 },
    { group: 'West', x: 4, y: 28 },
    { group: 'West', x: 5, y: 29 },
    { group: 'West', x: 6.5, y: 34 },
    { group: 'North', x: 6, y: 14 },
    { group: 'North', x: 7, y: 16 },
    { group: 'North', x: 8, y: 22 },
    { group: 'North', x: 9, y: 24 },
  ],
};
