import { annotated } from '../../fixture';
import { dagreGraph, pointStyle } from '../../fixture-data';

export default annotated('point-graph-edge', dagreGraph, {
  type: 'point',
  data: { source: 'Designer', target: 'Dev' },
  pulse: false,
  style: pointStyle,
});
