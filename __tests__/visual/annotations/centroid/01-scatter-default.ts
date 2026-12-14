import { annotated } from '../../fixture';
import { scatterValues } from '../../fixture-data';

export default annotated(
  'centroid-default',
  { type: 'scatter', data: scatterValues },
  { type: 'centroid' },
);
