import { annotated } from '../../fixture';
import { timeValues } from '../../fixture-data';

export default annotated(
  'quantile-area-default',
  { type: 'area', data: timeValues },
  { type: 'quantile', p: 0.9 },
);
