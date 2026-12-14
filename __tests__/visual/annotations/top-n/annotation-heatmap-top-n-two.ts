import { annotated } from '../../fixture';

export default annotated(
  {
    type: 'heatmap',
    title: 'Orders by region and channel',
    data: [
      { row: 'East', column: 'Online', value: 28 },
      { row: 'East', column: 'Retail', value: 10 },
      { row: 'East', column: 'Partner', value: 5 },
      { row: 'West', column: 'Online', value: 11 },
      { row: 'West', column: 'Retail', value: 8 },
      { row: 'West', column: 'Partner', value: 14 },
      { row: 'South', column: 'Online', value: 7 },
      { row: 'South', column: 'Retail', value: 19 },
      { row: 'South', column: 'Partner', value: 12 },
    ],
  },
  { type: 'topN', n: 2 },
);
