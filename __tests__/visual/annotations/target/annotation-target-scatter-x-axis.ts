import { annotated } from '../../fixture';
import { lineStyle, scatterValues } from '../../fixture-data';

export default annotated(
  { type: 'scatter', data: scatterValues },
  { type: 'target', target: 4.5, axis: 'x', label: 'Minimum reach', style: lineStyle },
);
