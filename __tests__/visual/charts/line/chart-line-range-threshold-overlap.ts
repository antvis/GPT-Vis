import { fixture } from '../../fixture';

export default fixture({
  type: 'line',
  style: { mark: { line: { shape: 'hv' } } },
  data: [0, 100, 0, 100].map((value, time) => ({ time, value })),
  annotations: [
    { type: 'range', data: { time: [0, 1] }, highlight: true, style: { fill: '#d93451' } },
    { type: 'thresholdHighlight', threshold: 50, style: { stroke: '#00835d' } },
  ],
});
