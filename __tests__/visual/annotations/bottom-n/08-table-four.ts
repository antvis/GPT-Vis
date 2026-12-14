import { annotated } from '../../fixture';
import { tableValues } from '../../fixture-data';

export default annotated(
  'bottom-n-table-four',
  { type: 'table', data: tableValues },
  { type: 'bottomN', n: 4, data: { field: 'value', column: 'value' } },
);
