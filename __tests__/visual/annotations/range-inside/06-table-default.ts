import { annotated } from '../../fixture';
import { tableValues } from '../../fixture-data';

export default annotated(
  'range-inside-table-default',
  { type: 'table', data: tableValues },
  { type: 'rangeInside', range: [30, 60], data: { field: 'value', column: 'value' } },
);
