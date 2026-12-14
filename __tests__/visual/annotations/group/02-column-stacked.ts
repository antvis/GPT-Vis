import { annotated } from '../../fixture';
import { groupedCategoryValues } from '../../fixture-data';

export default annotated(
  'group-stacked',
  { type: 'column', data: groupedCategoryValues, stack: true },
  { type: 'group', data: { group: 'Actual' } },
);
