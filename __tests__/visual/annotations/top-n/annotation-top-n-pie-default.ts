import { annotated } from '../../fixture';
import { categoryValues } from '../../fixture-data';

export default annotated({ type: 'pie', data: categoryValues }, { type: 'topN', n: 2 });
