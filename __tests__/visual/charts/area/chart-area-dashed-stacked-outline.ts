import { chartExample } from '../../chart-example';
import { fixture } from '../../fixture';

export default fixture({
  ...chartExample('area', 'Stacked areas'),
  style: { series: { Hydro: { line: { type: 'dashed' } } } },
});
