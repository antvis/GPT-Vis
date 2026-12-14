import { chartExample, customTheme } from '../../chart-example';
import { fixture } from '../../fixture';

export default fixture('summary-theme-custom', { ...chartExample('summary'), theme: customTheme });
