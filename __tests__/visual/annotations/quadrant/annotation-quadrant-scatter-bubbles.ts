import { annotated } from '../../fixture';
import { bubbleValues } from '../../fixture-data';

export default annotated(
  { type: 'scatter', data: bubbleValues },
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
