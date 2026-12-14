import { fixture } from '../fixture';

export const columnStacked = fixture('column-stacked', {
  type: 'column',
  data: [
    { category: 'R&D', value: 380, group: 'Q1' },
    { category: 'R&D', value: 420, group: 'Q2' },
    { category: 'R&D', value: 450, group: 'Q3' },
    { category: 'R&D', value: 500, group: 'Q4' },
    { category: 'Marketing', value: 250, group: 'Q1' },
    { category: 'Marketing', value: 300, group: 'Q2' },
    { category: 'Marketing', value: 280, group: 'Q3' },
    { category: 'Marketing', value: 350, group: 'Q4' },
    { category: 'Operations', value: 200, group: 'Q1' },
    { category: 'Operations', value: 220, group: 'Q2' },
    { category: 'Operations', value: 240, group: 'Q3' },
    { category: 'Operations', value: 260, group: 'Q4' },
    { category: 'HR', value: 180, group: 'Q1' },
    { category: 'HR', value: 190, group: 'Q2' },
    { category: 'HR', value: 200, group: 'Q3' },
    { category: 'HR', value: 210, group: 'Q4' },
  ],
  stack: true,
  title: 'Quarterly Expenditure by Department',
  axisXTitle: 'Department',
  axisYTitle: 'Expenditure (10K CNY)',
});
