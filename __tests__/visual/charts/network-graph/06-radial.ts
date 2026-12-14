import { chartExample } from '../../chart-example';
import { fixture } from '../../fixture';

export default fixture('network-graph-radial', {
  ...chartExample('network-graph'),
  layout: 'radial',
});
