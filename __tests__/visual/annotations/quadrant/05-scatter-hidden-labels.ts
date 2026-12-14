import { annotated } from '../../fixture';
import { scatterValues } from '../../fixture-data';

export default annotated(
  'quadrant-hidden-labels',
  { type: 'scatter', data: scatterValues },
  { type: 'quadrant', data: { x: 4.5, y: 55 }, highlight: 'topLeft', label: '' },
);
