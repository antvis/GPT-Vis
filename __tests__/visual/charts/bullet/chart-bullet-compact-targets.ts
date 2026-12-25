import { fixture } from '../../fixture';

export default fixture(
  {
    type: 'bullet',
    compact: true,
    axisXLabel: true,
    legend: true,
    measureName: 'Current',
    targetName: 'Previous',
    data: [
      { category: 'Visits', measures: [1200], targets: [900] },
      { category: 'Starts', measures: [684], targets: [733] },
      { category: 'Orders', measures: [310], targets: [219] },
    ],
  },
  { narrow: true },
);
