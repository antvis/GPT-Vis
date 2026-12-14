import { chartExample } from '../../chart-example';
import { fixture } from '../../fixture';

export default fixture('indented-tree-right-to-left', {
  ...chartExample('indented-tree'),
  direction: 'RL',
});
