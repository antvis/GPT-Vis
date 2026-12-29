import { annotated } from '../../fixture';
import { groupedCategoryValues } from '../../fixture-data';

export default annotated(
  { type: 'column', data: groupedCategoryValues, stack: true },
  { type: 'group', data: { group: 'Actual' } },
);
