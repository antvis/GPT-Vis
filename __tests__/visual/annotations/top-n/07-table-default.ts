import { annotated } from '../../fixture';
import { tableValues } from '../../fixture-data';

export default annotated(
  'top-n-table-default',
  { type: 'table', data: tableValues },
  { type: 'topN', n: 2, data: { field: 'value', column: 'value' } },
);
