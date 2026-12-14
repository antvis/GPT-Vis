import { annotated } from '../fixture';
import { categoryValues } from './shared';

export const contributionDefault = annotated(
  'contribution-default',
  { type: 'pie', data: categoryValues },
  {
    type: 'contribution',
    data: [{ category: 'D' }, { category: 'H' }],
  },
);
