import { annotated } from '../../fixture';
import { rangeStyle, scatterValues } from '../../fixture-data';

export default annotated(
  'quadrant-single-region',
  { type: 'scatter', data: scatterValues },
  {
    type: 'quadrant',
    data: { x: 4.5, y: 55 },
    highlight: 'bottomRight',
    labels: { bottomRight: 'Improve' },
    style: rangeStyle,
  },
);
