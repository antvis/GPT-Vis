import { annotated } from '../../fixture';
import { timeValues } from '../../fixture-data';

export default annotated(
  'thresholdHighlight-below',
  { type: 'area', data: timeValues },
  { type: 'thresholdHighlight', threshold: 55, direction: 'below' },
);
