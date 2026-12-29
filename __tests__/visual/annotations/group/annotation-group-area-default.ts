import { annotated } from '../../fixture';
import { groupedTimeValues } from '../../fixture-data';

export default annotated(
  { type: 'area', data: groupedTimeValues },
  { type: 'group', data: { group: 'Actual' } },
);
