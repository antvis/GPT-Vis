import { annotated } from '../../fixture';
import { timeValues } from '../../fixture-data';

export default annotated(
  'target-area-default',
  { type: 'area', data: timeValues },
  { type: 'target', target: 65 },
);
