import { annotated } from '../../fixture';
import { groupedTimeValues } from '../../fixture-data';

export default annotated(
  { type: 'line', data: groupedTimeValues },
  { type: 'group', data: { group: 'Actual' } },
);
