import { chartExample } from '../../chart-example';
import { fixture } from '../../fixture';

export default fixture(
  { ...chartExample('histogram', 'Request latency distribution'), annotations: undefined },
  { narrow: true },
);
