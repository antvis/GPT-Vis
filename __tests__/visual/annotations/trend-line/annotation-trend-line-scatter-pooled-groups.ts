import { strata } from '../../composition-data';
import { annotated } from '../../fixture';

export default annotated({ type: 'scatter', data: strata.data }, { type: 'trendLine' });
