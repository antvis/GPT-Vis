import { fixture } from '../../fixture';

export default fixture(
  {
    type: 'column',
    data: [
      { category: 'North', value: 71154055238 },
      { category: 'East', value: 38200000000 },
      { category: 'South', value: 27580000000 },
    ],
  },
  { tooltipAt: { x: 110, y: 72 } },
);
