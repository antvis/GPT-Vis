import { chartExample } from '../../chart-example';
import { fixture } from '../../fixture';

export default fixture('liquid-labels-hidden', {
  ...chartExample('liquid'),
  percent: 0,
  label: false,
});
