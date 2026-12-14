import { annotated } from '../../fixture';
import { timeValues } from '../../fixture-data';

export default annotated(
  'max-y-area-default',
  { type: 'area', data: timeValues },
  { type: 'maxY' },
);
