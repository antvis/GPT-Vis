import { fixture } from '../../fixture';

export default fixture({
  type: 'column',
  data: [28, 48, 94].map((value, i) => ({ category: ['A', 'B', 'C'][i], value })),
  annotations: [{ type: 'range', data: { category: ['A', 'B'] }, highlight: true }],
});
