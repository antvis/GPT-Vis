import { chartExample } from '../../chart-example';
import { fixture } from '../../fixture';

export default fixture({
  ...chartExample('radar', 'Unified axis scales'),
  style: { series: { B: { line: { type: 'dashed' } } } },
});
