import { annotated } from '../fixture';
import { shortCategoryValues } from './shared';

export const bottomNDefault = annotated(
  'bottomN-default',
  { type: 'table', data: shortCategoryValues },
  { type: 'bottomN', n: 2, data: { field: 'value', column: 'value' } },
);
