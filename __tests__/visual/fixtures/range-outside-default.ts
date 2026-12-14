import { annotated } from '../fixture';
import { shortCategoryValues } from './shared';

export const rangeOutsideDefault = annotated(
  'rangeOutside-default',
  { type: 'table', data: shortCategoryValues },
  { type: 'rangeOutside', range: [30, 60], data: { field: 'value', column: 'value' } },
);
