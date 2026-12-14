import { chartExample } from '../../chart-example';
import { fixture } from '../../fixture';

export default fixture({
  ...chartExample('liquid'),
  percent: 0.726,
  shape: 'triangle',
  label: { format: '.1%' },
});
