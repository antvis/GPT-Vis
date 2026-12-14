import { annotated } from '../fixture';
import { groupedCategoryValues } from './shared';

export const groupDefault = annotated(
  'group-default',
  { type: 'column', data: groupedCategoryValues, group: true },
  { type: 'group', data: { group: 'Actual' } },
);
