import { annotated } from '../../fixture';

export default annotated(
  {
    type: 'column',
    axisYFormat: '.0%',
    label: { format: '.1%' },
    data: [
      { category: 'Q1', value: 0.1286 },
      { category: 'Q2', value: 0.2439 },
      { category: 'Q3', value: 0.1832 },
    ],
  },
  { type: 'maxY', format: '.2%' },
);
