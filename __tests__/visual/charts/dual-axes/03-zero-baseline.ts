import { chartExample } from '../../chart-example';
import { fixture } from '../../fixture';

export default fixture('dual-axes-zero-baseline', {
  ...chartExample('dual-axes'),
  style: { startAtZero: true },
});
