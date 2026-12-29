import { fixture } from '../../fixture';

export default fixture({
  type: 'heatmap',
  title: 'Order anomalies by channel',
  data: [
    { row: 'North', column: 'Online', value: -3.4, label: '-31 orders\nz -3.4' },
    { row: 'North', column: 'Retail', value: 0 },
    { row: 'North', column: 'Partner', value: null },
    { row: 'North', column: 'Direct', value: 2.1 },
    { row: 'West', column: 'Online', value: -1.5 },
    { row: 'West', column: 'Retail', value: 3.9 },
    { row: 'West', column: 'Partner', value: 1.2 },
    { row: 'West', column: 'Direct', value: 0.5 },
    { row: 'Central', column: 'Online', value: 2.6 },
    { row: 'Central', column: 'Retail', value: -2.4 },
    { row: 'Central', column: 'Partner', value: 0 },
    { row: 'Central', column: 'Direct', value: -0.9 },
  ],
});
