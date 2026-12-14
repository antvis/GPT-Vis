import { chartExample } from '../../chart-example';
import { fixture } from '../../fixture';

export default fixture('column-compact-labels', {
  ...chartExample('column'),
  label: { format: '.2s' },
  style: { axis: { grid: false } },
});
