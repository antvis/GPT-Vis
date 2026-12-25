import { fixture } from '../../fixture';

export default fixture({
  type: 'radar',
  title: 'Change by quarter (%)',
  align: true,
  data: [
    { name: 'Q1', value: 24, group: 'North' },
    { name: 'Q2', value: -12, group: 'North' },
    { name: 'Q3', value: 8, group: 'North' },
    { name: 'Q4', value: 30, group: 'North' },
    { name: 'Q1', value: -6, group: 'South' },
    { name: 'Q2', value: 15, group: 'South' },
    { name: 'Q3', value: 20, group: 'South' },
    { name: 'Q4', value: 10, group: 'South' },
  ],
});
