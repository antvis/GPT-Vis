import { annotated } from '../../fixture';
import { timeValues } from '../../fixture-data';

export default annotated(
  'max-x-area-default',
  { type: 'area', data: timeValues },
  { type: 'maxX' },
);
