import { annotated } from '../../fixture';
import { pointStyle, scatterValues } from '../../fixture-data';

export default annotated(
  'centroid-selected-pulse',
  { type: 'scatter', data: scatterValues },
  { type: 'centroid', data: [{ x: 3 }, { x: 4 }, { x: 6 }], pulse: true, style: pointStyle },
);
