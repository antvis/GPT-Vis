import { chartExample } from '../../chart-example';
import { fixture } from '../../fixture';

export default fixture('waterfall-custom-palette', {
  ...chartExample('waterfall'),
  style: { palette: ['#027f6b', '#a84370', '#4160aa'] },
});
