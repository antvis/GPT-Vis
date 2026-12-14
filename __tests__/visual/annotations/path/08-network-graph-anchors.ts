import { annotated } from '../../fixture';
import { dagreGraph, lineStyle } from '../../fixture-data';

export default annotated('path-graph-anchors', dagreGraph, {
  type: 'path',
  data: [{ name: 'PM' }, { name: 'Designer' }, { name: 'QA' }],
  label: 'Sequence',
  style: lineStyle,
});
