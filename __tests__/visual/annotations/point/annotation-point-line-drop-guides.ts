import { annotated } from '../../fixture';
import { guideLine } from '../../fixture-data';

export default annotated(guideLine, {
  type: 'point',
  data: { time: 3, value: 36 },
  dropTo: ['x', 'y'],
  pulse: false,
  label: 'Audit',
});
