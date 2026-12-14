import { annotated } from '../../fixture';
import { heatmapValues } from '../../fixture-data';

export default annotated(
  { type: 'heatmap', data: heatmapValues },
  { type: 'rangeInside', range: [17, 24], label: '' },
);
