import { chartExample } from '../../chart-example';
import { fixture } from '../../fixture';

export default fixture('area-local-style', {
  ...chartExample('area'),
  style: { mark: { area: { fillOpacity: 0.25 }, line: { lineWidth: 3 } } },
});
