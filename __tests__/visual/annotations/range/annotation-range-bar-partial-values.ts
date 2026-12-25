import { fixture } from '../../fixture';

export default fixture({
  type: 'bar',
  data: [28, 48, 94].map((value, i) => ({ category: ['A', 'B', 'C'][i], value })),
  annotations: [
    { type: 'range', data: { value: [30, 60] }, highlight: true, style: { fill: '#d93451' } },
  ],
});
