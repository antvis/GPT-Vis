import { annotated } from '../../fixture';
import { heatmapValues } from '../../fixture-data';

export default annotated(
  { type: 'heatmap', data: heatmapValues },
  { type: 'thresholdHighlight', threshold: 25, direction: 'above', label: '' },
);
