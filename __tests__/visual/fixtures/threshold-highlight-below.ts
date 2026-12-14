import { annotated } from '../fixture';
import { timeValues } from './shared';

export const thresholdHighlightBelow = annotated(
  'thresholdHighlight-below',
  { type: 'area', data: timeValues },
  { type: 'thresholdHighlight', threshold: 55, direction: 'below' },
);
