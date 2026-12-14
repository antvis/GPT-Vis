import { annotated } from '../fixture';
import { groupedCategoryValues } from './shared';

export const groupStacked = annotated(
  'group-stacked',
  { type: 'column', data: groupedCategoryValues, stack: true },
  { type: 'group', data: { group: 'Actual' } },
);
