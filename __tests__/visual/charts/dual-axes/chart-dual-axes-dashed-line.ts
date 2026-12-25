import { chartExample } from '../../chart-example';
import { fixture } from '../../fixture';

export default fixture({
  ...chartExample('dual-axes'),
  style: { mark: { line: { type: 'dashed' } } },
});
