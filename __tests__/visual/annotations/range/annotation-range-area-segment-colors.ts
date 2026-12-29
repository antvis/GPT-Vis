import { fixture } from '../../fixture';

export default fixture({
  type: 'area',
  data: [13, 19, 15, 16, 17, 8, 10].map((value, i) => ({ time: [0, 2, 3, 5, 7, 8, 10][i], value })),
  annotations: [
    { type: 'range', data: { time: [0, 2] }, highlight: true, style: { fill: '#d93451' } },
    { type: 'range', data: { time: [7, 10] }, highlight: true, style: { fill: '#00835d' } },
  ],
});
