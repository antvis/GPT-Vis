import { chartExample } from '../../chart-example';
import { fixture } from '../../fixture';

export default fixture({
  ...chartExample('funnel'),
  label: { format: ',.0f' },
});
