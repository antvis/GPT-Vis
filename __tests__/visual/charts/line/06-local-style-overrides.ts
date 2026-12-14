import { chartExample, customTheme } from '../../chart-example';
import { fixture } from '../../fixture';

export default fixture('line-local-style-overrides', {
  ...chartExample('line'),
  theme: customTheme,
  subtitle: 'Local palette and line style take precedence',
  style: { palette: ['#ad3560'], mark: { line: { lineWidth: 2, lineDash: [6, 4] } } },
});
