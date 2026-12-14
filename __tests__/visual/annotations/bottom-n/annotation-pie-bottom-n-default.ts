import { annotated } from '../../fixture';
import { categoryValues } from '../../fixture-data';

export default annotated({ type: 'pie', data: categoryValues }, { type: 'bottomN', n: 2 });
