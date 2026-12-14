import { annotated } from '../../fixture';
import { tableValues } from '../../fixture-data';

export default annotated(
  { type: 'table', data: tableValues },
  {
    type: 'thresholdHighlight',
    threshold: 55,
    direction: 'above',
    data: { field: 'value', column: 'value' },
  },
);
