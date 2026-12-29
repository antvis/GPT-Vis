import { annotated } from '../../fixture';
import { groupedCategoryValues } from '../../fixture-data';

export default annotated(
  { type: 'bar', data: groupedCategoryValues, group: true },
  { type: 'group', data: { group: 'Actual' } },
);
