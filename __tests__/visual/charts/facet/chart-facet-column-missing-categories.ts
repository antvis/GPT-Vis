import { fixture } from '../../fixture';

export default fixture(
  {
    type: 'facet',
    by: 'store',
    title: 'Orders by channel',
    chart: { type: 'column' },
    data: [
      { store: 'London', category: 'Retail', value: 48 },
      { store: 'London', category: 'Online', value: 35 },
      { store: 'London', category: 'Partners', value: 12 },
      { store: 'Paris', category: 'Online', value: 27 },
      { store: 'Paris', category: 'Partners', value: 17 },
    ],
  },
  { viewport: { width: 760, height: 340 } },
);
