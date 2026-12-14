import { chartExample, customTheme } from '../../chart-example';
import { fixture } from '../../fixture';

export default fixture('network-graph-theme-custom', {
  ...chartExample('network-graph'),
  theme: customTheme,
});
