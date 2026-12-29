import { annotated } from '../../fixture';
import { guideLine, lineStyle } from '../../fixture-data';

export default annotated(guideLine, {
  type: 'path',
  data: { time: 3 },
  style: lineStyle,
  label: 'Release',
});
