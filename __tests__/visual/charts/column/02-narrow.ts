import { chartExample } from '../../chart-example';
import { fixture } from '../../fixture';

export default fixture(
  'column-narrow',
  chartExample('column', 'Automatic layout for long category labels'),
  { narrow: true },
);
