import { annotated } from '../../fixture';
import { tableValues } from '../../fixture-data';

export default annotated(
  'contribution-table-default',
  { type: 'table', data: tableValues },
  {
    type: 'contribution',
    data: { field: 'value', column: 'value', row: [{ category: 'D' }, { category: 'F' }] },
  },
);
