import { fixture, type Config } from './fixture';

const paired: Config = {
  type: 'scatter',
  title: 'Discovery vs holdout conversion',
  axisXTitle: 'Conversion (%)',
  data: [
    {
      y: 'East / App',
      x: 35,
      group: 'Discovery',
      label: '35%',
      sample: '3,100',
      result: '+7 pp',
    },
    { y: 'East / App', x: 42, group: 'Holdout', label: '42%' },
    {
      y: 'App',
      x: 30,
      group: 'Discovery',
      label: '30%',
      sample: '4,500',
      result: 'No change',
    },
    { y: 'App', x: 30, group: 'Holdout', label: '30%' },
    {
      y: 'Dormant',
      x: 16,
      group: 'Discovery',
      label: '16%',
      sample: '1,250',
      result: '-6 pp',
    },
    { y: 'Dormant', x: 10, group: 'Holdout', label: '10%' },
  ],
  annotations: [
    { type: 'dumbbell' },
    {
      type: 'sideColumns',
      columns: [
        { field: 'sample', title: 'Sample' },
        { field: 'result', title: 'Change' },
      ],
    },
  ],
  label: true,
};

export const categoryDumbbell = fixture(paired);
export const categoryDumbbellNarrow = fixture(paired, { narrow: true });

export const categoryDots = fixture({
  type: 'scatter',
  title: 'Return on ad spend',
  axisXTitle: 'Return (x)',
  data: [
    { y: 'Referral', x: 4.62, spend: '$48k', label: '4.62x' },
    { y: 'Search', x: 3.23, spend: '$75k', label: '3.23x' },
    { y: 'Display', x: 2.16, spend: '$62k', label: '2.16x' },
  ],
  annotations: [{ type: 'sideColumns', columns: [{ field: 'spend', title: 'Spend' }] }],
  label: true,
});

const actuals = [
  { category: 'Chengdu', value: 28, benchmark: 36, gap: '-8 pp', additional: '+112' },
  { category: 'Nanjing', value: 34, benchmark: 39, gap: '-5 pp', additional: '+64' },
  { category: 'Wuhan', value: 43, benchmark: 42, gap: '+1 pp' },
  { category: 'Hangzhou', value: 38 },
].map(({ category, value, benchmark, ...details }) => ({
  category,
  measures: [value],
  targets: benchmark === undefined ? undefined : [benchmark],
  ranges: benchmark === undefined ? undefined : [22, benchmark, 50],
  ...details,
}));

const bullet: Config = {
  type: 'bullet',
  title: 'Activation rates by city',
  axisYTitle: 'Activation (%)',
  data: actuals,
  annotations: [
    {
      type: 'sideColumns',
      columns: [
        { field: 'gap', title: 'Gap' },
        { field: 'additional', title: 'Gain' },
      ],
    },
  ],
};

export const categoryBullet = fixture(bullet);
export const categoryBulletNarrow = fixture(bullet, { narrow: true });
export const categoryBulletDark = fixture(bullet, { theme: 'dark' });

export const categoryBulletMultiple = fixture({
  type: 'bullet',
  title: 'Actuals against two benchmarks',
  data: [
    {
      category: 'North',
      measures: [-8, 12],
      targets: [25, 40],
      ranges: [-20, 0, 30],
    },
    {
      category: 'South',
      measures: [10, 15],
      targets: [18],
      ranges: [-10, 5, 20],
    },
  ],
});

export const categoryBulletVertical = fixture({
  type: 'bullet',
  orientation: 'vertical',
  title: 'Activation rates by city',
  axisYTitle: 'Activation (%)',
  data: actuals.slice(0, 3),
  annotations: [
    { type: 'sideColumns', columns: [{ field: 'additional', title: 'Potential lift' }] },
  ],
});

export const categorySignedChanges = fixture({
  type: 'bar',
  title: 'Regions with material sales changes',
  axisYTitle: 'Change (USD thousands)',
  data: [
    { category: 'East', value: -18.48, context: '-14%', status: 'Material' },
    { category: 'South', value: 8.12, context: '+10%', status: 'Material' },
    { category: 'West', value: 1.3, context: '+2%', status: 'Below cutoff' },
  ],
  annotations: [
    {
      type: 'sideColumns',
      columns: [
        { field: 'context', title: 'Relative' },
        { field: 'status', title: 'Result' },
      ],
    },
  ],
});
