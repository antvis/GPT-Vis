import { annotated } from '../../fixture';
import { tableValues } from '../../fixture-data';

export default annotated(
  { type: 'table', data: tableValues },
  { type: 'outlier', factor: 1.5, data: { field: 'value', column: 'value' } },
);
