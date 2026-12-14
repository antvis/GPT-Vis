import { chartExample } from '../../chart-example';
import { fixture } from '../../fixture';

export default fixture('network-graph-concentric', {
  ...chartExample('network-graph'),
  layout: 'concentric',
});
