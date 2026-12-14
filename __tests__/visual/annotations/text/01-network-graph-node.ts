import { annotated } from '../../fixture';
import { dagreGraph } from '../../fixture-data';

export default annotated('text-graph', dagreGraph, {
  type: 'text',
  data: { name: 'Designer' },
  label: 'Review node',
});
