import { fixture } from '../../fixture';

export default fixture(
  {
    type: 'facet',
    by: 'region',
    title: 'Revenue by channel',
    chart: { type: 'line' },
    data: [
      { region: 'East', time: 'Jan', value: 45, group: 'Retail' },
      { region: 'East', time: 'Feb', value: 52, group: 'Retail' },
      { region: 'East', time: 'Mar', value: 48, group: 'Retail' },
      { region: 'East', time: 'Jan', value: 22, group: 'Online' },
      { region: 'East', time: 'Feb', value: 29, group: 'Online' },
      { region: 'East', time: 'Mar', value: 38, group: 'Online' },
      { region: 'West', time: 'Feb', value: 26, group: 'Online' },
      { region: 'West', time: 'Mar', value: 45, group: 'Online' },
    ],
  },
  { viewport: { width: 760, height: 340 } },
);
