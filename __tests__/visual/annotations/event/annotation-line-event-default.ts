import { annotated } from '../../fixture';
import { timeValues } from '../../fixture-data';

export default annotated({ type: 'line', data: timeValues }, { type: 'event', data: { time: 4 } });
