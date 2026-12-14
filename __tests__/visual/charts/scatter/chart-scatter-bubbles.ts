import { chartExample } from '../../chart-example';
import { fixture } from '../../fixture';
import { bubbleValues } from '../../fixture-data';

export default fixture({
  ...chartExample('scatter'),
  data: bubbleValues,
  style: { mark: { point: { size: 14 } } },
});
