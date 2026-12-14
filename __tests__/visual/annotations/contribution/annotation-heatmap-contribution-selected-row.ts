import { annotated } from '../../fixture';
import { heatmapValues } from '../../fixture-data';

export default annotated(
  { type: 'heatmap', data: heatmapValues },
  { type: 'contribution', data: { row: 'East' } },
);
