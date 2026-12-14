import { fixture } from '../fixture';

export const quadrantBubbles = fixture('quadrant-bubbles', {
  type: 'scatter',
  data: [
    { x: 1, y: 24, size: 10 },
    { x: 2, y: 58, size: 20 },
    { x: 3, y: 31, size: 30 },
    { x: 4, y: 76, size: 40 },
    { x: 5, y: 29, size: 50 },
    { x: 6, y: 54, size: 60 },
    { x: 7, y: 36, size: 70 },
    { x: 8, y: 140, size: 80 },
  ],
  annotations: [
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
  ],
});
