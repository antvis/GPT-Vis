import { createRangeSelection } from '../range-selection';
import type { AnnotationComponent } from '../registry';

export const rangeInside: AnnotationComponent<'rangeInside'> = createRangeSelection(
  (value, [lower, upper]) => value >= lower && value <= upper,
  (value) => `Inside range: ${value}`,
);
