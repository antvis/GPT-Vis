import { annotated } from '../../fixture';
import { groupedTimeValues } from '../../fixture-data';

export default annotated(
  { type: 'line', theme: 'dark', data: groupedTimeValues },
  { type: 'last', style: { dimOpacity: 1 } },
);
