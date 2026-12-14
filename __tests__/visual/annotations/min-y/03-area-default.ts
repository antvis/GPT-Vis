import { annotated } from '../../fixture';
import { timeValues } from '../../fixture-data';

export default annotated(
  'min-y-area-default',
  { type: 'area', data: timeValues },
  { type: 'minY' },
);
