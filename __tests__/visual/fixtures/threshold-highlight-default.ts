import { annotated } from '../fixture';
import { timeValues } from './shared';

export const thresholdHighlightDefault = annotated(
  'thresholdHighlight-default',
  { type: 'area', data: timeValues },
  { type: 'thresholdHighlight', threshold: 55, direction: 'above' },
);
