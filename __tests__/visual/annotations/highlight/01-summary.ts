import { annotated } from '../../fixture';
import { summaryReport } from '../../fixture-data';

export default annotated(
  'highlight-summary',
  { type: 'summary', text: summaryReport },
  { type: 'highlight', data: { text: 'Total Revenue' }, style: { fill: '#f5d46b' } },
);
