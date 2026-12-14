import { chartExample } from '../../chart-example';
import { fixture } from '../../fixture';

export default fixture('funnel-label-format', {
  ...chartExample('funnel'),
  label: { format: ',.0f' },
});
