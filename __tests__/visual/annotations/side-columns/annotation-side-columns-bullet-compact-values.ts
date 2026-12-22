import { fixture } from '../../fixture';

export default fixture(
  {
    type: 'bullet',
    mini: true,
    data: [
      { category: 'Visits', measures: [1200], targets: [900], total: '1,200' },
      { category: 'Starts', measures: [684], targets: [733], total: '684' },
      { category: 'Orders', measures: [310], targets: [219], total: '310' },
    ],
    annotations: [
      {
        type: 'sideColumns',
        columns: [{ field: 'total', title: '', align: 'right', tooltip: false }],
      },
    ],
  },
  { viewport: { width: 320, height: 128 } },
);
