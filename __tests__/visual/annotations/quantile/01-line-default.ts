import { annotated } from '../../fixture';
import { timeValues } from '../../fixture-data';

export default annotated(
  'quantile-default',
  { type: 'line', data: timeValues },
  { type: 'quantile', p: 0.9 },
);
