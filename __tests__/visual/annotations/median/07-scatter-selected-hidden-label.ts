import { annotated } from '../../fixture';
import { lineStyle, scatterValues } from '../../fixture-data';

export default annotated(
  'median-selected-hidden-label',
  { type: 'scatter', data: scatterValues },
  { type: 'median', data: [{ x: 2 }, { x: 4 }, { x: 7 }], axis: 'x', label: '', style: lineStyle },
);
