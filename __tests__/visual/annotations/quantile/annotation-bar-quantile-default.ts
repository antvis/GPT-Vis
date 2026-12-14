import { annotated } from '../../fixture';
import { categoryValues } from '../../fixture-data';

export default annotated({ type: 'bar', data: categoryValues }, { type: 'quantile', p: 0.9 });
