import { annotated } from '../../fixture';
import { scatterValues } from '../../fixture-data';

export default annotated(
  { type: 'scatter', data: scatterValues },
  { type: 'text', data: { x: 4 }, label: 'Reviewed' },
);
