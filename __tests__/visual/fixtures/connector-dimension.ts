import { annotated } from '../fixture';
import { guideLine } from './shared';

export const connectorDimension = annotated('connector-dimension', guideLine, {
  type: 'connector',
  shape: 'dimension',
  data: [
    { time: 3, value: 36 },
    { time: 4, value: 57 },
  ],
  label: '+21',
});
