import { annotated } from '../../fixture';
import { timeValues } from '../../fixture-data';

export default annotated({ type: 'area', data: timeValues }, { type: 'outlier', factor: 1.5 });
