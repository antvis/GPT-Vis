import { annotated } from '../../fixture';
import { guideLine } from '../../fixture-data';

export default annotated(guideLine, {
  type: 'text',
  data: { time: 3.5, value: 51 },
  label: 'Estimate',
  style: { labelFill: '#702946', labelFontSize: 16 },
});
