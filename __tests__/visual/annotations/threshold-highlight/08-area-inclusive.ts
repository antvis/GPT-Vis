import { annotated } from '../../fixture';
import { timeValues } from '../../fixture-data';

export default annotated(
  'threshold-highlight-area-inclusive',
  { type: 'area', data: timeValues },
  { type: 'thresholdHighlight', threshold: 58, direction: 'above', inclusive: true },
);
