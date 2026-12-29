import { chartExample, customTheme } from '../../chart-example';
import { fixture } from '../../fixture';

export default fixture({
  ...chartExample('network-graph'),
  theme: customTheme,
});
