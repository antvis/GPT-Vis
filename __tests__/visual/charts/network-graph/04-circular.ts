import { chartExample } from '../../chart-example';
import { fixture } from '../../fixture';

export default fixture('network-graph-circular', {
  ...chartExample('network-graph'),
  layout: 'circular',
});
