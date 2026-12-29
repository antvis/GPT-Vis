import { annotated } from '../../fixture';
import { dagreGraph, lineStyle } from '../../fixture-data';

export default annotated(dagreGraph, {
  type: 'connector',
  data: [{ name: 'PM' }, { name: 'QA' }],
  shape: 'curve',
  label: 'Review',
  style: lineStyle,
});
