import { annotated } from '../../fixture';
import { guideLine, rangeStyle } from '../../fixture-data';

export default annotated('range-y-only', guideLine, {
  type: 'range',
  data: { value: [32, 48] },
  style: rangeStyle,
  label: '',
});
