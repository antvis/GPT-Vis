import { annotated } from '../../fixture';
import { tableValues } from '../../fixture-data';

export default annotated(
  'rangeOutside-default',
  { type: 'table', data: tableValues },
  { type: 'rangeOutside', range: [30, 60], data: { field: 'value', column: 'value' } },
);
