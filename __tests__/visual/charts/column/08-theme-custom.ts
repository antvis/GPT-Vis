import { chartExample, customTheme } from '../../chart-example';
import { fixture } from '../../fixture';

export default fixture('column-theme-custom', { ...chartExample('column'), theme: customTheme });
