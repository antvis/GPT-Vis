import { annotated } from '../../fixture';
import { scatterValues } from '../../fixture-data';

export default annotated(
  'quadrant-scatter-labels',
  { type: 'scatter', data: scatterValues },
  {
    type: 'quadrant',
    data: { x: 4.5, y: 55 },
    labels: {
      topRight: 'Scale up',
      topLeft: 'Investigate',
      bottomLeft: 'Monitor',
      bottomRight: 'Optimize',
    },
  },
);
