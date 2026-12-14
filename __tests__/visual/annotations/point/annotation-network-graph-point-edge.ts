import { annotated } from '../../fixture';
import { dagreGraph, pointStyle } from '../../fixture-data';

export default annotated(dagreGraph, {
  type: 'point',
  data: { source: 'Designer', target: 'Dev' },
  pulse: false,
  style: pointStyle,
});
