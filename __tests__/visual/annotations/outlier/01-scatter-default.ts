import { annotated } from '../../fixture';
import { scatterValues } from '../../fixture-data';

export default annotated(
  'outlier-default',
  { type: 'scatter', data: scatterValues },
  { type: 'outlier', factor: 1.5 },
);
