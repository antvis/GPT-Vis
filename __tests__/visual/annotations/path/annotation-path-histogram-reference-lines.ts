import { fixture } from '../../fixture';

export default fixture({
  type: 'histogram',
  data: [0, 0, 1, 1, 1, 2, 3, 4, 4, 5, 7, 8],
  bin: { mode: 'fixedWidth', width: 2 },
  axisXTitle: 'Value',
  axisYTitle: 'Frequency',
  annotations: [
    { type: 'path', data: { value: 3 }, label: 'Reference value' },
    { type: 'path', data: { count: 2 }, label: 'Reference frequency' },
    {
      type: 'path',
      data: [
        { value: 4, count: 4 },
        { value: 7, count: 3 },
      ],
    },
  ],
});
