import { annotated } from '../../fixture';
import { dagreGraph, highlightStyle } from '../../fixture-data';

export default annotated(dagreGraph, {
  type: 'highlight',
  data: [{ name: 'Designer' }, { source: 'Designer', target: 'Dev' }],
  style: highlightStyle,
});
