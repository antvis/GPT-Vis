import { fixture } from '../../fixture';

export default fixture({
  type: 'scatter',
  data: [1, 5, 3, 5, 2, 4, 7].map((y, x) => ({ x, y })),
  annotations: [{ type: 'range', data: { x: [1, 4], y: [2, 4] }, highlight: true }],
});
