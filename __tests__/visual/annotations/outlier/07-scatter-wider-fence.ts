import { annotated } from '../../fixture';
import { highlightStyle } from '../../fixture-data';

export default annotated(
  'outlier-wider-fence',
  {
    type: 'scatter',
    data: [
      { x: 1, y: 24 },
      { x: 2, y: 58 },
      { x: 3, y: 31 },
      { x: 4, y: 76 },
      { x: 5, y: 29 },
      { x: 6, y: 54 },
      { x: 7, y: 36 },
      { x: 8, y: 140 },
      { x: 9, y: 240 },
    ],
  },
  {
    type: 'outlier',
    factor: 3,
    data: [{ x: 2 }, { x: 3 }, { x: 4 }, { x: 5 }, { x: 6 }, { x: 7 }, { x: 9 }],
    style: highlightStyle,
  },
);
