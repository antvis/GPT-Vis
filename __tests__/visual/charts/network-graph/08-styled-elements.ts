import { chartExample } from '../../chart-example';
import { fixture } from '../../fixture';

export default fixture('network-graph-styled-elements', {
  ...chartExample('network-graph'),
  layout: 'dagre',
  style: { node: { type: 'diamond' }, edge: { type: 'cubic' } },
});
