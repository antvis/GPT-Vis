import { annotated } from '../../fixture';
import { guideLine, pointStyle } from '../../fixture-data';

export default annotated('point-array-and-coordinate', guideLine, {
  type: 'point',
  data: [{ time: 2 }, { time: 3.5, value: 46 }],
  pulse: true,
  dropTo: ['x'],
  style: pointStyle,
  label: 'Check',
});
