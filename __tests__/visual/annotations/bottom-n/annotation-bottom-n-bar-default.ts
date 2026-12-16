import { annotated } from '../../fixture';
import { categoryValues } from '../../fixture-data';

export default annotated({ type: 'bar', data: categoryValues }, { type: 'bottomN', n: 2 });
