import { annotated } from '../../fixture';

export default {
  ...annotated(
    {
      type: 'scatter',
      data: [
        [9, 51],
        [22, 65],
        [24, 38],
        [32, 53],
        [37, 74],
        [51, 45],
        [48, 32],
        [68, 61],
        [72, 43],
        [84, 56],
        [61, 52],
        [84, 52],
      ].map(([x, y]) => ({ x, y })),
    },
    { type: 'maxX', style: { dimOpacity: 1 } },
  ),
  viewport: { width: 375, height: 305 },
};
