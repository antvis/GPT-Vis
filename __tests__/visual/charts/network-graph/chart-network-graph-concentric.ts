import { chartExample } from '../../chart-example';
import { fixture } from '../../fixture';

export default fixture({
  ...chartExample('network-graph'),
  layout: 'concentric',
});
