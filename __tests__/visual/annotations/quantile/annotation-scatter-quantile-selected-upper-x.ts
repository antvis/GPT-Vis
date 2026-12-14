import { annotated } from '../../fixture';
import { lineStyle, scatterValues } from '../../fixture-data';

export default annotated(
  { type: 'scatter', data: scatterValues },
  { type: 'quantile', data: [{ x: 2 }, { x: 4 }, { x: 7 }], p: 1, axis: 'x', style: lineStyle },
);
