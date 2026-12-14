import { chartExample } from '../../chart-example';
import { fixture } from '../../fixture';

export default fixture('violin-zero-baseline', {
  ...chartExample('violin'),
  style: { startAtZero: true },
});
