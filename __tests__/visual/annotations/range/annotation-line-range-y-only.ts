import { annotated } from '../../fixture';
import { guideLine, rangeStyle } from '../../fixture-data';

export default annotated(guideLine, {
  type: 'range',
  data: { value: [32, 48] },
  style: rangeStyle,
  label: '',
});
