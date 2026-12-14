import { chartExample } from '../../chart-example';
import { fixture } from '../../fixture';

export default fixture(
  'line-shared-tooltip',
  chartExample('line', 'Shared crosshair and dense axes'),
  { tooltipAt: { x: 266, y: 156 } },
);
