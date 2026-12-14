import { annotated } from '../fixture';
import { summaryReport } from './shared';

export const highlightSummary = annotated(
  'highlight-summary',
  { type: 'summary', text: summaryReport },
  { type: 'highlight', data: { text: 'Total Revenue' }, style: { fill: '#f5d46b' } },
);
