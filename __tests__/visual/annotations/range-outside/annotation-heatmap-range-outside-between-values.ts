import { annotated } from '../../fixture';
import { heatmapValues } from '../../fixture-data';

export default annotated(
  { type: 'heatmap', data: heatmapValues },
  { type: 'rangeOutside', range: [17, 30], label: '' },
);
