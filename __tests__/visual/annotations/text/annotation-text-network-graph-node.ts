import { annotated } from '../../fixture';
import { dagreGraph } from '../../fixture-data';

export default annotated(dagreGraph, {
  type: 'text',
  data: { name: 'Designer' },
  label: 'Review node',
});
