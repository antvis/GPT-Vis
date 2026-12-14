import { annotated } from '../../fixture';
import { guideLine } from '../../fixture-data';

export default annotated(guideLine, {
  type: 'connector',
  data: [{ time: 2 }, { time: 4 }],
  shape: 'bracket',
  orientation: 'vertical',
  label: 'Bracket',
});
