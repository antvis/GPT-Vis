import { annotated } from '../../fixture';
import { guideLine } from '../../fixture-data';

export default annotated('range-line', guideLine, {
  type: 'range',
  data: { time: [2, 4] },
  label: 'Campaign',
});
