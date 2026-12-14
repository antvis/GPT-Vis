import { chartExample, customTheme } from '../../chart-example';
import { fixture } from '../../fixture';

export default fixture('table-theme-custom', { ...chartExample('table'), theme: customTheme });
