import { annotated } from '../../fixture';
import { heatmapValues } from '../../fixture-data';

export default annotated(
  { type: 'heatmap', data: heatmapValues },
  {
    type: 'highlight',
    data: [
      { row: 'North', column: 'W2' },
      { row: 'East', column: 'W2' },
    ],
  },
);
