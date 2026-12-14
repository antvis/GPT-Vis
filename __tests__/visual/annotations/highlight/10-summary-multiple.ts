import { annotated } from '../../fixture';
import { highlightStyle, summaryReport } from '../../fixture-data';

export default annotated(
  'highlight-summary-multiple',
  { type: 'summary', text: summaryReport },
  {
    type: 'highlight',
    data: [{ text: 'Total Revenue' }, { text: 'North America' }],
    style: highlightStyle,
  },
);
