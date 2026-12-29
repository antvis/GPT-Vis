import { chartExample } from '../../chart-example';
import { fixture } from '../../fixture';

export default fixture(
  {
    ...chartExample('histogram', 'Request latency distribution'),
    separateZero: false,
    bin: { mode: 'targetCount', count: 12 },
    annotations: undefined,
  },
  { narrow: true },
);
