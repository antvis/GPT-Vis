import { annotated } from '../../fixture';
import { groupedTimeValues } from '../../fixture-data';

export default annotated(
  'group-line-default',
  { type: 'line', data: groupedTimeValues },
  { type: 'group', data: { group: 'Actual' } },
);
