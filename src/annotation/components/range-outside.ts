import { createRangeSelection } from '../range-selection';
import type { AnnotationComponent } from '../registry';

export const rangeOutside: AnnotationComponent<'rangeOutside'> = createRangeSelection(
  (value, [lower, upper]) => value < lower || value > upper,
  (value) => `Outside range: ${value}`,
);
