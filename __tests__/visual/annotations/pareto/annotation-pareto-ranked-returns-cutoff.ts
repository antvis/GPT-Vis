import { annotated } from '../../fixture';

export default annotated(
  {
    type: 'column',
    title: 'Pareto of return causes',
    axisXTitle: 'Cause rank',
    axisYTitle: 'Share of returns',
    data: [0.35, 0.24, 0.16, 0.09, 0.07, 0.05, 0.04].map((value, index) => ({
      category: String(index + 1),
      value,
    })),
  },
  { type: 'pareto', threshold: 0.8 },
);
