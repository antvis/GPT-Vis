import { chartExample } from '../../chart-example';
import { fixture } from '../../fixture';

export default fixture('boxplot-zero-baseline', {
  ...chartExample('boxplot'),
  style: { startAtZero: true },
});
