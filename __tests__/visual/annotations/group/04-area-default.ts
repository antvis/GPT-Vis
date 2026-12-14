import { annotated } from '../../fixture';
import { groupedTimeValues } from '../../fixture-data';

export default annotated(
  'group-area-default',
  { type: 'area', data: groupedTimeValues },
  { type: 'group', data: { group: 'Actual' } },
);
