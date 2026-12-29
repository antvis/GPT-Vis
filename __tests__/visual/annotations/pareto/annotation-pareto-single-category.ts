import { annotated } from '../../fixture';

export default annotated(
  {
    type: 'column',
    title: 'Pareto of a single return cause',
    data: [{ category: '1', value: 1 }],
  },
  { type: 'pareto', threshold: 0.8 },
);
