import { annotated } from '../../fixture';
import { tableValues } from '../../fixture-data';

export default annotated(
  'bottomN-default',
  { type: 'table', data: tableValues },
  { type: 'bottomN', n: 2, data: { field: 'value', column: 'value' } },
);
