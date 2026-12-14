import { chartExample } from '../../chart-example';
import { fixture } from '../../fixture';

export default fixture('histogram-automatic-bins', {
  ...chartExample('histogram'),
  binNumber: undefined,
});
