import { fixture } from '../../fixture';

export default fixture({
  type: 'histogram',
  data: [1, 1, 1],
  axisXTitle: 'Observed value',
  annotations: [
    { type: 'thresholdX', threshold: 1, label: 'Mean' },
    { type: 'thresholdX', threshold: 2, label: 'Outside the domain' },
  ],
});
