import { strata } from '../../composition-data';
import { fixture } from '../../fixture';

export default fixture(
  { ...strata, chart: { ...strata.chart, annotations: [{ type: 'trendLine', method: 'linear' }] } },
  { viewport: { width: 760, height: 580 } },
);
