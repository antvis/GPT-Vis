import { fixture } from '../../fixture';

export default fixture({
  type: 'bar',
  stack: true,
  data: [
    [2, 75, -46, -3],
    [4, 58, -68, -2],
    [1, 62, -52, -1],
    [12, 48, -39, -16],
    [2, 51, -58, -3],
  ].flatMap((row, i) =>
    row.map((value, j) => ({
      category: `M${i + 1}`,
      group: ['Fees', 'Sales', 'Costs', 'Returns'][j],
      value,
    })),
  ),
});
