import { annotated } from '../../fixture';
import { tableValues } from '../../fixture-data';

export default annotated(
  'range-outside-table-narrow',
  { type: 'table', data: tableValues },
  { type: 'rangeOutside', range: [40, 55], data: { field: 'value', column: 'value' } },
);
