import { annotated } from '../../fixture';
import { guideLine } from '../../fixture-data';

export default annotated(guideLine, {
  type: 'connector',
  data: [{ time: 1 }, { time: 4 }],
  shape: 'dimension',
  orientation: 'horizontal',
  label: '3 months',
});
